# frozen_string_literal: true

module RedmineSubprojectCollapse
  DEFAULT_SETTINGS = {
    'default_state' => 'collapsed', # collapsed | first_level | expanded
    'default_mode' => 'native', # native (Redmine's own list) | advanced
    'default_view' => 'cards',
    'remember_state' => '1',
    'show_count' => '1',
    'expand_on_filter' => '1',
    'show_metrics' => '1',
    'project_colors' => ''
  }.freeze

  STATES = %w[collapsed first_level expanded].freeze
  VIEWS = %w[cards tree table compact org].freeze
  MODES = %w[native advanced].freeze
  MODE_COOKIE = 'sc_mode'

  LABEL_KEYS = {
    expandAll: :expand_all, collapseAll: :collapse_all,
    expand: :expand, collapse: :collapse,
    title: :title, subtitle: :subtitle, search: :search, clearSearch: :clear_search,
    tree: :tree, cards: :cards, table: :table, compact: :compact, org: :org,
    chart: :org, views: :views,
    all: :all, myProjects: :my_projects, bookmarked: :bookmarked, active: :active,
    closed: :closed, archived: :archived, other: :other, filter: :filter,
    sort: :sort, naturalOrder: :natural_order, nameAsc: :name_asc, nameDesc: :name_desc,
    mostSubprojects: :most_subprojects, mostIssues: :most_issues, recent: :recent, totalProjects: :total_projects,
    mainProjects: :main_projects, subprojects: :subprojects, openIssues: :open_issues,
    overdueIssues: :overdue_issues, project: :project, status: :status, progress: :progress,
    issues: :issues, overview: :overview, activity: :activity, settings: :settings,
    favorite: :favorite, unfavorite: :unfavorite, favorites: :favorites, empty: :empty,
    descriptions: :descriptions, totalIssues: :total_issues, reset: :reset,
    noMetrics: :no_metrics, sector: :sector, sectors: :sectors, allSectors: :all_sectors,
    overdue: :overdue_filter, overdueFilter: :overdue_filter, nearDue: :near_due,
    portfolio: :portfolio, zoomIn: :zoom_in, zoomOut: :zoom_out, fit: :fit,
    details: :details, done: :done, actions: :actions, directIssues: :direct_issues,
    rootProject: :root_project, updated: :updated, closedIssues: :closed_issues,
    fullscreen: :fullscreen, exitFullscreen: :exit_fullscreen, showDetails: :show_details,
    advancedView: :advanced_view, nativeView: :native_view
  }.freeze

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

    # The user's choice (cookie, set by the toggle button) wins over the admin default.
    def mode_for(cookie_value)
      return cookie_value if MODES.include?(cookie_value)

      MODES.include?(settings['default_mode']) ? settings['default_mode'] : 'native'
    end

    # Configuration handed to the browser as JSON (see _head.html.erb).
    def client_config(user_id, projects: {}, mode: nil)
      s = settings
      state = STATES.include?(s['default_state']) ? s['default_state'] : 'collapsed'
      view = VIEWS.include?(s['default_view']) ? s['default_view'] : 'cards'
      {
        mode: MODES.include?(mode) ? mode : mode_for(nil),
        modeCookie: MODE_COOKIE,
        defaultState: state,
        defaultView: view,
        remember: s['remember_state'] == '1',
        showCount: s['show_count'] == '1',
        expandOnFilter: s['expand_on_filter'] == '1',
        showMetrics: s['show_metrics'] == '1',
        colors: parse_colors(s['project_colors']),
        storageKey: "redmine_subproject_collapse:#{user_id}",
        projects: projects,
        labels: labels
      }
    end

    private

    def labels
      translations = LABEL_KEYS.transform_values { |key| translate(key) }
      translations[:count] = translate(:count, n: '__COUNT__')
      translations[:showing] = translate(:showing, shown: '__SHOWN__', total: '__TOTAL__')
      translations[:projectsCount] = translate(:projects_count, n: '__COUNT__')
      translations
    end

    def translate(key, **options)
      translation_key = "subproject_collapse_#{key}"
      ::I18n.t(translation_key, **options,
               default: ::I18n.t(translation_key, locale: :en, **options))
    end
  end
end

require_relative 'redmine_subproject_collapse/project_metadata'
require_relative 'redmine_subproject_collapse/hooks'
