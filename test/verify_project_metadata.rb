# frozen_string_literal: true

# Run with Rails runner against an isolated Redmine database that contains
# projects and issues, including at least one private issue in a public project.
# Changes to status percentages and plugin settings are rolled back.

def check(condition, message)
  raise message unless condition
end

def verify_metadata(user, candidates, helpers)
  data = RedmineSubprojectCollapse::ProjectMetadata.new(user, candidates, helpers).as_json
  visible_projects = Project.visible(user).where(id: candidates.map(&:id)).to_a
  check(data.keys.sort == visible_projects.map(&:to_param).sort, 'Project scope does not match Redmine visibility')

  visible_projects.each do |project|
    actual = data.fetch(project.to_param)
    unless user.allowed_to?(:view_issues, project)
      check(actual[:total].nil? && !actual[:hrefs].key?(:issues), 'Unauthorized issue counts or links were exposed')
      next
    end

    issues = Issue.visible(user).where(project_id: project.id).includes(:status).to_a
    open_issues = issues.reject(&:closed?)
    overdue = open_issues.count { |issue| issue.due_date && issue.due_date < user.today }
    near_due = open_issues.count { |issue| issue.due_date && (user.today..(user.today + 7)).cover?(issue.due_date) }
    progress_sum = issues.sum(&:done_ratio)
    progress = issues.empty? ? nil : (progress_sum.to_f / issues.size).round
    expected = {
      total: issues.size, open: open_issues.size, closed: issues.size - open_issues.size,
      overdue: overdue, nearDue: near_due, progressSum: progress_sum, progress: progress
    }
    check(actual.slice(*expected.keys) == expected, "Incorrect metrics for #{project.identifier} (user #{user.id})")
  end
  data
end

admin = User.active.find_by!(admin: true)
anonymous = User.anonymous
projects = Project.all.to_a
helpers = Rails.application.routes.url_helpers
private_project_ids = Project.visible(admin).where(is_public: false).pluck(:id)
private_issue = Issue.visible(admin).where(is_private: true, project_id: Project.visible(anonymous).select(:id)).first
check(!private_project_ids.empty?, 'Seed at least one private project for the permission check')
check(private_issue && !Issue.visible(anonymous).exists?(private_issue.id), 'Seed a public project with an issue invisible to anonymous users')
check(IssueStatus.count >= 2, 'Seed at least two issue statuses')

User.current = admin
ActiveRecord::Base.transaction do
  Setting.plugin_redmine_subproject_collapse = RedmineSubprojectCollapse.settings.merge('show_metrics' => '1')
  Setting.issue_done_ratio = 'issue_field'
  verify_metadata(admin, projects, helpers)
  verify_metadata(anonymous, projects, helpers)

  # Exercise both status-defined ratios and the stored issue-field fallback.
  IssueStatus.where(id: private_issue.status_id).update_all(default_done_ratio: 37)
  IssueStatus.where.not(id: private_issue.status_id).update_all(default_done_ratio: nil)
  Setting.issue_done_ratio = 'issue_status'
  verify_metadata(admin, projects, helpers)
  verify_metadata(anonymous, projects, helpers)

  Setting.plugin_redmine_subproject_collapse = RedmineSubprojectCollapse.settings.merge('show_metrics' => '0')
  data = RedmineSubprojectCollapse::ProjectMetadata.new(admin, projects, helpers).as_json
  check(!data.empty? && data.values.all? { |item| item[:total].nil? && item[:progressSum].nil? && item[:hrefs][:overview] }, 'Disabled metrics should preserve project links')
  check(RedmineSubprojectCollapse::ProjectMetadata.new(admin, [], helpers).as_json.empty?, 'Empty project scope should remain empty')

  raise ActiveRecord::Rollback
end

puts 'Project metadata verified: project and issue visibility, due dates, issue-field and status progress, optional metrics, and empty scopes.'
