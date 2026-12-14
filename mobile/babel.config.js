const path = require('path');

module.exports = function (api) {
	const isTest = api.cache.using(() => process.env.NODE_ENV === 'test');
	const aliasPlugins = isTest
		? []
		: [
				[
					'module-resolver',
					{
						extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
						alias: {
							'@': path.resolve(__dirname, 'src'),
							'@test-support': path.resolve(__dirname, 'test/support'),
						},
					},
				],
			];
	return {
		presets: ['babel-preset-expo'],
		plugins: [...aliasPlugins, 'react-native-reanimated/plugin'],
	};
};
