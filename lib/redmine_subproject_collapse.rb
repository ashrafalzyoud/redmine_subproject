# frozen_string_literal: true

module RedmineSubprojectCollapse
  DEFAULT_SETTINGS = {
    'default_state' => 'smart', # smart | collapsed | first_level | expanded
    'remember_state' => '1',
    'show_count' => '1',
    'expand_on_filter' => '1'
  }.freeze

  STATES = %w[smart collapsed first_level expanded].freeze

  class << self
    def settings
      stored = Setting.plugin_redmine_subproject_collapse
      DEFAULT_SETTINGS.merge(stored.is_a?(Hash) ? stored : {})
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
