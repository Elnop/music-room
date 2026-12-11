import { reactNativeConfig } from '@brutalway/oxlint-config-react-native';
import { colorFiles } from '@brutalway/oxlint-config-react-native/colorFiles';
import { designSystemPrimitives } from '@brutalway/oxlint-config-react-native/designSystemPrimitives';
import { reactHookFormConfig } from '@brutalway/oxlint-config-react-hook-form';
import { tanstackQueryConfig } from '@brutalway/oxlint-config-tanstack-query';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
	extends: [
		typescriptConfig(),
		reactNativeConfig,
		tanstackQueryConfig,
		reactHookFormConfig,
		designSystemPrimitives({
			components: ['Pressable', 'TouchableOpacity', 'Text', 'TextInput'],
			files: ['src/shared/features/theme/**'],
		}),
		colorFiles([
			'src/shared/features/image-colors/**',
			'test/unit/shared/features/image-colors/**',
		]),
	],
	rules: {
		'line-width/max-len': ['error', { code: 100, tabWidth: 2 }],
	},
});
