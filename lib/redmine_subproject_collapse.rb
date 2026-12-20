# frozen_string_literal: true

module RedmineSubprojectCollapse
  DEFAULT_SETTINGS = {
    'default_state' => 'smart', # smart | collapsed | first_level | expanded
    'remember_state' => '1',
    'show_count' => '1',
    'expand_on_filter' => '1',
    'project_colors' => ''
  }.freeze

  STATES = %w[smart collapsed first_level expanded].freeze

  class << self
    def settings
      stored = Setting.plugin_redmine_subproject_collapse
      DEFAULT_SETTINGS.merge(stored.is_a?(Hash) ? stored : {})
    end

    # "identifier = 340" or "identifier = #e11d48" per line -> { identifier => value }
    def parse_colors(text)
      text.to_s.each_line.each_with_object({}) do |line, map|
        key, value = line.split(/[=:]/, 2).map { |part| part.to_s.strip }
        next if key.blank? || value.blank?

        map[key] = value if value.match?(/\A(\d{1,3}|#?\h{6})\z/)
      end
    end

    # Configuration handed to the browser as JSON (see _head.html.erb).
    def client_config(user_id)
      s = settings
      state = STATES.include?(s['default_state']) ? s['default_state'] : 'smart'
      {
        defaultState: state,
        remember: s['remember_state'] == '1',
        showCount: s['show_count'] == '1',
        expandOnFilter: s['expand_on_filter'] == '1',
        colors: parse_colors(s['project_colors']),
        storageKey: "redmine_subproject_collapse:#{user_id}",
        labels: {
          expandAll: ::I18n.t(:subproject_collapse_expand_all),
          collapseAll: ::I18n.t(:subproject_collapse_collapse_all),
          expand: ::I18n.t(:subproject_collapse_expand),
          collapse: ::I18n.t(:subproject_collapse_collapse),
          count: ::I18n.t(:subproject_collapse_count, n: '__COUNT__')
        }
      }
    end
  end
end

require_relative 'redmine_subproject_collapse/hooks'
