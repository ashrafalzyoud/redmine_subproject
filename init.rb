# frozen_string_literal: true

require File.expand_path('lib/redmine_subproject_collapse', __dir__)

Redmine::Plugin.register :redmine_subproject_collapse do
  name 'Redmine Project Workspace'
  author 'Anton Sergeev, Liane Hampe, xmera Solutions GmbH'
  description 'Project directory with hierarchy, cards, table, organization chart and visible issue metrics'
  version '2.0.10'
  url 'https://github.com/ashrafalzyoud/redmine_subproject'
  author_url 'https://github.com/liaham'

  requires_redmine version_or_higher: '5.0'

  settings default: RedmineSubprojectCollapse::DEFAULT_SETTINGS,
           partial: 'settings/subproject_collapse'
end
