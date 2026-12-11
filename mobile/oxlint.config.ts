import { reactNativeConfig } from '@brutalway/oxlint-config-react-native';
import { colorFiles } from '@brutalway/oxlint-config-react-native/colorFiles';
import { designSystemPrimitives } from '@brutalway/oxlint-config-react-native/designSystemPrimitives';
import { reactHookFormConfig } from '@brutalway/oxlint-config-react-hook-form';
import { tanstackQueryConfig } from '@brutalway/oxlint-config-tanstack-query';
import { testingConfig } from '@brutalway/oxlint-config-testing';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
	extends: [
		typescriptConfig(),
		reactNativeConfig,
		tanstackQueryConfig,
		reactHookFormConfig,
		testingConfig,
		designSystemPrimitives({
			components: ['Pressable', 'TouchableOpacity', 'Text', 'TextInput'],
			files: ['src/shared/features/theme/**'],
		}),
		colorFiles([
			'src/shared/features/image-colors/**',
			'test/integration/shared/features/image-colors/**',
		]),
	],
});
