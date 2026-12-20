# Redmine Subproject Collapse

This plugin lets any user toggle subprojects

![Redmine Plugin Version](https://img.shields.io/badge/Redmine_Plugin-v0.2.0-red) ![Redmine Version](https://img.shields.io/badge/Redmine-v5.0.x-blue) ![Language Support](https://img.shields.io/badge/Languages-en,_de,_pl,_fr,_ja-green) ![Version Stage](https://img.shields.io/badge/Stage-release-important)

The Redmine Subproject Collapse plugin is a Redmine plugin and allows to expand and collapse subprojects.

—

![Redmine Subproject Collapse Usage](https://circle.xmera.de/attachments/download/244/redmine_subproject_collapse_usage.gif)

## Compatibility

Redmine 5.x, 6.x and 7.x. Plain JavaScript, no jQuery dependency. Works in LTR and RTL (e.g. Arabic) and follows the theme's text color.

## Features

* Tidy layout: aligned rows, one indent step with a guide line, expanded cards span the full row (card/grid themes)
* Smart sizing: layout is decided from the numbers (how many subprojects, how deep) - small groups stay compact, big ones get more room; default state "Smart" opens small groups only
* Per-project toggle button (keyboard accessible, `aria-expanded`)
* "Expand all" / "Collapse all" buttons
* Number of nested subprojects shown on collapsed projects
* Remembers each user's open/closed projects (browser localStorage)
* Everything opens automatically when a filter is applied, so results are never hidden
* No flash of content and no hidden projects if JavaScript fails
* Administration > Plugins > Configure: initial state (all collapsed / first level open / all expanded), remember state, show count, open on filter
* Languages: en, ar, de, fr, pl, ja

## Installation

```shell
cd redmine/plugins
git clone https://github.com/ashrafalzyoud/redmine_subproject redmine_subproject_collapse   # the folder name must be redmine_subproject_collapse
# restart Redmine; no migration needed
```

## Changelog

All notable changes to this plugin will be reported in the [changelog](https://circle.xmera.de/projects/redmine-subproject-collapse/repository/redmine_subproject_collapse/entry/CHANGELOG.md).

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
