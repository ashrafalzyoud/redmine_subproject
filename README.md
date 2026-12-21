# Redmine Subproject Collapse — Project Portfolio

![Plugin version](https://img.shields.io/badge/Redmine_Plugin-v2.0.11-blue) ![Redmine](https://img.shields.io/badge/Redmine-5%20%7C%206%20%7C%207-red)

A project portfolio integrated with Redmine's projects page, with five layouts for navigating sectors, departments and projects, and permission-aware issue indicators.

[دليل الاستخدام بالعربية](#دليل-الاستخدام-بالعربية)

## Compatibility

Designed for Redmine 5.x, 6.x and 7.x. Plain JavaScript with no jQuery or external asset dependencies. Supports RTL and LTR. The plugin enhances Redmine's Board view and uses its current project query.

## Features

* Five modes: smart sector cards, expandable tree, comparison table, compact sector directory and organizational chart.
* Consistent sector colors with optional administrator-defined colors.
* Project totals, subproject counts, open, closed, overdue and due-soon issue indicators, and progress bars.
* Instant search, project filters, sorting, favorites and quick links to permitted project modules.
* Expand/collapse controls, a smart initial hierarchy state, browser display preferences, fullscreen where supported, keyboard focus and responsive layouts.
* Arabic and English portfolio labels. Existing translations remain available for the original controls.

## How the indicators work

| Indicator | Source |
| --- | --- |
| Project status | Redmine's native project status (active, closed or archived when visible). |
| Open / closed issues | The issue status's native open/closed flag. |
| Overdue issues | Visible open issues whose due date precedes the current user's date. Issues without due dates are not overdue. |
| Due soon | Visible open issues due today or within the next seven days. |
| Progress | Average effective Redmine issue done ratio, respecting the configured tracking method. A project with no visible issues has no calculated progress. |

Sector and parent metrics aggregate the visible projects in their hierarchy. Portfolio totals count each visible issue only once. No project custom fields are needed. The overdue issue badge is an independent warning alongside the project status.

## Usage

Open **Projects**, select Redmine's **Board** display option, and choose the portfolio layout. The native project query, project links and permissions determine the available projects and issues. Include closed projects in Redmine's own status filter to display them in the portfolio. Filter and sort the displayed projects using the portfolio toolbar.

Administrators can configure the initial view, hierarchy expansion, stored preferences, issue indicators and sector colors under **Administration → Plugins → Configure**.

Use the **Project details** checkbox to show or hide per-project rollups, status, progress, issue counts, module shortcuts and favorites. The portfolio summary and project navigation stay available. The choice is remembered when browser preferences are enabled.

## Installation

```shell
cd redmine/plugins
git clone https://github.com/ashrafalzyoud/redmine_subproject redmine_subproject_collapse   # the folder name must be redmine_subproject_collapse
# restart Redmine; no migration needed
```

For an upgrade, replace the contents of `redmine_subproject_collapse` with the new package, keeping the plugin folder name, and restart Redmine. Refresh the plugin assets if your deployment caches them.

## دليل الاستخدام بالعربية

تضيف الإضافة خمس طرق عرض متكاملة لصفحة المشاريع: البطاقات الذكية، العرض الشجري، الجدول، المختصر، والهيكل التنظيمي. افتح صفحة **المشاريع** واختر عرض **اللوحة** الأصلي في Redmine لتظهر الواجهة الجديدة.

* تُحسب نسب الإنجاز من متوسط نسب إنجاز المهام الفعلية في Redmine.
* تُحسب المهام المتأخرة من المهام المفتوحة التي مضى تاريخ استحقاقها.
* تظهر المهام القريبة من الاستحقاق إذا كان موعدها اليوم أو خلال الأيام السبعة التالية.
* يعتمد وضع المشروع على حالة المشروع الأصلية وتظهر المهام المتأخرة كتنبـيه مستقل.
* تراعي الإضافة صلاحيات كل مستخدم عند عرض البيانات والمؤشرات.
* خيار «تفاصيل المشاريع» لإظهار أو إخفاء ملخص المشروع وحالته ونسبة إنجازه وأعداد مهامه وروابطه والمفضلة.

لعرض المشاريع المغلقة اختر حالتها ضمن فلتر المشاريع الأصلي في Redmine.

ضع مجلد `redmine_subproject_collapse` داخل `plugins` في Redmine ثم أعد تشغيل النظام. لا يلزم ترحيل قاعدة البيانات أو إنشاء حقول مخصصة.

## Changelog

See the local [changelog](CHANGELOG.md).

## Maintainer

This project is maintained by xmera Solutions GmbH.

## Context Information

This plugin is part of a plugin selection aiming to provide the information security management system solution xmera Omnia.

All plugins in the selection are compatible with [Redmine](https://redmine.org) version 4 and higher.

More information about xmera Omnia can be found at [xmera](https://xmera.de).

## Support

For any question on the usage of this plugin please use the [xmera Circle » Community Portal](https://circle.xmera.de). If you found a problem with the software, please create an issue on [xmera Circle](https://circle.xmera.de) or [GitHub](https://github.com/ashrafalzyoud/redmine_subproject).

If you are a xmera Solutions customer you may alternatively forward your issue to the xmera Service Customer Portal.

## Security

xmera Solutions takes the security of our software products seriously. 

If you believe you have found a security vulnerability in any xmera Solutions-owned repository, please report it to us as described in the [SECURITY.md](/SECURITY.md).

## Code of Conduct

We pledge to act and interact in ways that contribute to an open, welcoming, diverse, inclusive, and healthy community. 

Please read our [Code of Conduct](https://circle.xmera.de/projects/contributors-guide/wiki/Code-of-conduct) to make sure that you agree to follow it.

## Contributing

Your contributions are highly appreciated. There are plenty ways [how you can help](https://circle.xmera.de/projects/contributors-guide/wiki).

In case you like to improve the code, please create a pull request on GitHub. Bigger changes need to be discussed on [xmera Circle » Community Portal](https://circle.xmera.de) first.

## History

Redmine Subproject Collapse plugin is a fork of https://github.com/anton-sergeev/redmine_subproject_collapse.git. 

Many thanks to the original author Anton Sergeev!

## License

The MIT License (MIT)

Copyright © 2017 Anton Sergeev  
Copyright © 2021-2023 Liane Hampe, (liaham@xmera.de), xmera Solutions GmbH.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
