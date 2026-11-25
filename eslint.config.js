'use strict';

const { defineConfig, globalIgnores } = require( 'eslint/config' );
const globals = require( 'globals' );
const wikimedia = require( 'eslint-config-wikimedia/flat' );

// Directories with their own config, which other configs don't apply to.
// These were directories with `"root": true` in .eslintrc.json.
const rootDirs = {
	resources: [ 'resources/**' ],
	tests: [ 'tests/node-qunit/**' ]
};

// Shared by resources and tests (was resources/.eslintshared.json)
const sharedConfig = [
	wikimedia( 'jquery', 'mediawiki' ),
	{
		languageOptions: {
			globals: {
				util: 'readonly',
				wikibase: 'readonly',
				dataValues: 'readonly',
				globeCoordinate: 'readonly'
			}
		},
		rules: {
			'max-len': [
				'warn',
				{
					code: 110,
					ignoreComments: true
				}
			],
			'no-jquery/no-class-state': 'off',
			'no-jquery/no-sizzle': 'off'
		}
	}
];

module.exports = defineConfig( [
	globalIgnores( [
		// Build
		'vendor/',
		'docs/',
		'coverage/',

		// Language files written automatically by TranslateWiki
		'**/i18n/**/*.json',
		'!**/i18n/**/en.json',
		'!**/i18n/**/qqq.json'
	] ),

	// Gruntfile.js, etc.
	{
		ignores: Object.values( rootDirs ).flat(),
		extends: [ wikimedia( 'server' ) ]
	},

	// Code which runs in MediaWiki
	{
		files: rootDirs.resources,
		extends: [ wikimedia( 'client' ), sharedConfig ],
		rules: {
			'max-len': 'off',
			'no-jquery/no-done-fail': 'warn'
		},
		settings: {
			jsdoc: {
				preferredTypes: {
					CaptionData: 'CaptionData',
					CaptionsPanel: 'CaptionsPanel',
					datamodel: 'datamodel',
					EntityInputWidget: 'EntityInputWidget',
					MediaInfo: 'MediaInfo',
					StatementPanel: 'StatementPanel'
				}
			}
		}
	},

	// QUnit tests, run in Node
	{
		files: rootDirs.tests,
		extends: [ wikimedia( 'server' ), sharedConfig, wikimedia( 'qunit' ) ],
		languageOptions: {
			sourceType: 'commonjs',
			globals: globals.browser
		},
		rules: {
			'max-len': 'off',
			'n/no-missing-require': 'off'
		}
	}
] );
