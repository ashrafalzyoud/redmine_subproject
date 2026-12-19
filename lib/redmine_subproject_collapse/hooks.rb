# frozen_string_literal: true

module RedmineSubprojectCollapse
  # Adds the plugin's assets to the page head. The partial itself decides
  # whether the current page is the projects index.
  class Hooks < Redmine::Hook::ViewListener
    render_on :view_layouts_base_html_head, partial: 'subproject_collapse/head'
  end
end
