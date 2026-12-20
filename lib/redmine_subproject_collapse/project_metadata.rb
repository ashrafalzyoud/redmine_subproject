# frozen_string_literal: true

module RedmineSubprojectCollapse
  # Data for the projects already rendered by the native board query. Metrics
  # respect issue privacy, disabled modules and project role permissions.
  class ProjectMetadata
    def initialize(user, entries, view)
      @user = user
      @entries = Array(entries)
      @view = view
    end

    def as_json(*_args)
      ids = @entries.grep(Project).map(&:id)
      return {} if ids.empty?

      projects = Project.visible(@user).where(id: ids).includes(:enabled_modules).to_a
      issue_project_ids = projects.select { |p| @user.allowed_to?(:view_issues, p) }.map(&:id)
      bookmark_ids = @user.bookmarked_project_ids
      counts = metrics_enabled? ? issue_counts(issue_project_ids) : {}

      projects.to_h do |project|
        [project.to_param, {
          status: project_status(project),
          member: @user.member_of?(project),
          bookmarked: bookmark_ids.include?(project.id),
          updatedOn: project.updated_on&.iso8601,
          hrefs: project_links(project, issue_project_ids.include?(project.id))
        }.merge(counts.fetch(project.id, unavailable_counts))]
      end
    rescue StandardError => e
      # Optional enrichment must never break the native project directory.
      Rails.logger.warn("Redmine Subproject Collapse: project metadata unavailable (#{e.class})")
      {}
    end

    private

    def metrics_enabled?
      RedmineSubprojectCollapse.settings['show_metrics'] == '1'
    end

    def unavailable_counts
      {total: nil, open: nil, closed: nil, overdue: nil, nearDue: nil, progress: nil, progressSum: nil}
    end

    def issue_counts(ids)
      return {} if ids.empty?

      issue = Issue.arel_table
      status = IssueStatus.arel_table
      today = @user.today
      open_status = status[:is_closed].eq(false)
      ratio = issue[:done_ratio]
      if Issue.use_status_for_done_ratio?
        # Identical to Issue#done_ratio: a configured status percentage takes precedence.
        ratio = Arel::Nodes::NamedFunction.new('COALESCE', [status[:default_done_ratio], ratio])
      end
      # A closed issue is finished work: count it as 100% so projects with many
      # closed issues are not understated when closing does not set the ratio.
      ratio = Arel::Nodes::Case.new.when(status[:is_closed].eq(true)).then(100).else(ratio)

      rows = Issue.visible(@user).where(project_id: ids).joins(:status).
        group(issue[:project_id]).pluck(
          issue[:project_id],
          issue[:id].count,
          sum_where(open_status),
          sum_where(open_status.and(issue[:due_date].lt(today))),
          sum_where(open_status.and(issue[:due_date].between(today..(today + 7)))),
          Arel::Nodes::NamedFunction.new('SUM', [ratio])
        )

      counts = ids.to_h do |id|
        [id, {total: 0, open: 0, closed: 0, overdue: 0, nearDue: 0, progress: nil, progressSum: 0}]
      end
      rows.each do |id, total, open_count, overdue, near_due, progress_sum|
        counts[id] = {
          total: total.to_i,
          open: open_count.to_i,
          closed: total.to_i - open_count.to_i,
          overdue: overdue.to_i,
          nearDue: near_due.to_i,
          progress: (progress_sum.to_f / total.to_i).round,
          progressSum: progress_sum.to_i
        }
      end
      counts
    rescue StandardError => e
      # If the optional aggregate is unavailable, keep project navigation usable.
      Rails.logger.warn("Redmine Subproject Collapse: issue metrics unavailable (#{e.class})")
      {}
    end

    def sum_where(condition)
      value = Arel::Nodes::Case.new.when(condition).then(1).else(0)
      Arel::Nodes::NamedFunction.new('SUM', [value])
    end

    def project_status(project)
      return 'active' if project.active?
      return 'closed' if project.closed?
      return 'archived' if project.archived?

      'other'
    end

    def project_links(project, issues_allowed)
      links = {overview: @view.project_path(project)}
      links[:activity] = @view.project_activity_path(project) if @user.allowed_to?({controller: 'activities', action: 'index'}, project)
      links[:issues] = @view.project_issues_path(project) if issues_allowed
      links[:settings] = @view.settings_project_path(project) if @user.allowed_to?({controller: 'projects', action: 'settings'}, project)
      links
    end
  end
end
