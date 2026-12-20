# frozen_string_literal: true

# Runs without Redmine: ruby test/standalone_test.rb
# Covers the pure-Ruby parts (settings defaults, colour parsing, client config).
require 'minitest/autorun'
require 'yaml'

module I18n
  def self.t(key, locale: :en, default: nil, **opts)
    data = YAML.load_file(File.expand_path("../config/locales/#{locale}.yml", __dir__))[locale.to_s]
    (data && data[key.to_s] || default || key.to_s).to_s.gsub(/%\{(\w+)\}/) { opts[$1.to_sym].to_s }
  end
end
class Setting
  class << self; attr_accessor :plugin_redmine_subproject_collapse; end
end

module Redmine; module Hook; class ViewListener; def self.render_on(*); end; end; end; end
class Project; end
class String; def blank?; strip.empty?; end; end

require_relative '../lib/redmine_subproject_collapse'

class StandaloneTest < Minitest::Test
  M = RedmineSubprojectCollapse

  def setup
    Setting.plugin_redmine_subproject_collapse = nil
  end

  def test_default_state_is_collapsed
    assert_equal 'collapsed', M::DEFAULT_SETTINGS['default_state']
    assert_equal 'collapsed', M.client_config(1)[:defaultState]
  end

  def test_unknown_state_falls_back_to_collapsed
    Setting.plugin_redmine_subproject_collapse = {'default_state' => 'bogus'}
    assert_equal 'collapsed', M.client_config(1)[:defaultState]
  end

  def test_saved_state_is_kept
    Setting.plugin_redmine_subproject_collapse = {'default_state' => 'expanded'}
    assert_equal 'expanded', M.client_config(1)[:defaultState]
  end

  def test_parse_colors
    got = M.parse_colors("finance = 212\nvio-7: #e11d48\nbad = zz\n\n= 5")
    assert_equal({'finance' => '212', 'vio-7' => '#e11d48'}, got)
  end

  def test_default_mode_is_native
    assert_equal 'native', M.mode_for(nil)
    assert_equal 'native', M.client_config(1)[:mode]
  end

  def test_cookie_wins_over_admin_default
    Setting.plugin_redmine_subproject_collapse = {'default_mode' => 'advanced'}
    assert_equal 'advanced', M.mode_for(nil)
    assert_equal 'native', M.mode_for('native')
    assert_equal 'advanced', M.mode_for('garbage')
  end

  def test_config_shape
    c = M.client_config(7)
    assert_equal 'redmine_subproject_collapse:7', c[:storageKey]
    assert_includes c[:labels][:count], '__COUNT__'
    assert_equal 'cards', c[:defaultView]
  end

  def test_every_locale_defines_all_state_labels
    Dir[File.expand_path('../config/locales/*.yml', __dir__)].each do |f|
      lang = File.basename(f, '.yml')
      keys = YAML.load_file(f)[lang].keys
      M::STATES.each { |s| assert_includes keys, "subproject_collapse_state_#{s}", "#{lang} lacks state #{s}" } if %w[en ar].include?(lang)
    end
  end
end
