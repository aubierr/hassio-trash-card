import babel from '@rollup/plugin-babel';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import license from 'rollup-plugin-license';
import nodeResolve from '@rollup/plugin-node-resolve';
import serve from 'rollup-plugin-serve';
import terser from '@rollup/plugin-terser';
import typescript from '@rollup/plugin-typescript';

// eslint-disable-next-line no-process-env
const dev = process.env.ROLLUP_WATCH;

const serveOptions = {
  contentBase: [ './dist' ],
  host: '0.0.0.0',
  port: 5_200,
  allowCrossOrigin: true,
  headers: {
    'Access-Control-Allow-Origin': '*'
  }
};

// Keeps the licenses of the bundled third-party packages in dist/trashcard.js,
// which is the only file HACS distributes. Added after terser so it is not stripped.
const licenseBanner = license({
  banner: {
    commentStyle: 'ignored',
    content: [
      '<%= pkg.name %> <%= pkg.version %>',
      'Licensed under the <%= pkg.license %> license, see LICENSE and NOTICE.',
      '',
      'This file bundles the following third-party packages:',
      '<% _.forEach(dependencies, function (dependency) { %>',
      '------------------------------------------------------------------------',
      '<%= dependency.name %> <%= dependency.version %> (<%= dependency.license %>)',
      '<%= dependency.licenseText %>',
      '<% }) %>'
    ].join('\n')
  }
});

const plugins = [
  typescript({
    declaration: false,
    exclude: [ '**/*.test.ts' ]
  }),
  nodeResolve(),
  json(),
  commonjs(),
  babel({
    presets: [
    [
      '@babel/preset-env',
      {
        useBuiltIns: 'entry',
        corejs: '3.22'
      }
    ]
  ],
    babelHelpers: 'bundled'
  }),
  ...dev ? [ serve(serveOptions) ] : [ terser(), licenseBanner ]
];

export default [
  {
    input: 'src/trashcard.ts',
    output: {
      dir: 'dist',
      format: 'es',
      inlineDynamicImports: true
    },
    plugins,
    moduleContext (id) {
      const thisAsWindowForModules = [
        'node_modules/@formatjs/intl-utils/lib/src/diff.js',
        'node_modules/@formatjs/intl-utils/lib/src/resolve-locale.js'
      ];

      // eslint-disable-next-line no-underscore-dangle
      if (thisAsWindowForModules.some(id_ => id.trimEnd().endsWith(id_))) {
        return 'window';
      }
    },
    onwarn(warning, warn) {
      //console.debug('warning', warning);
      if (warning.code === 'CIRCULAR_DEPENDENCY') {
          if(warning.message.includes('/luxon/')) {
              return;
          }
      }
      warn(warning);
    }
  }
];
