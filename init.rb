# frozen_string_literal: true

require File.expand_path('lib/redmine_subproject_collapse', __dir__)

Redmine::Plugin.register :redmine_subproject_collapse do
  name 'Sub Projects Collapse Plugin'
  author 'Anton Sergeev, Liane Hampe, xmera Solutions GmbH'
  description 'Expand and collapse subprojects on the projects list (Redmine 5, 6 and 7)'
  version '1.4.3'
  url 'https://github.com/ashrafalzyoud/redmine_subproject'
  author_url 'https://github.com/liaham'

  requires_redmine version_or_higher: '5.0'

  settings default: RedmineSubprojectCollapse::DEFAULT_SETTINGS,
           partial: 'settings/subproject_collapse'
end
