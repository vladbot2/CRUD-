import { Text, TextInput, type TextInputProps, View } from 'react-native';

type AppInputProps = TextInputProps & {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  containerClassName?: string;
  inputClassName?: string;
};

export function AppInput({
  label,
  error,
  helperText,
  required,
  containerClassName,
  inputClassName,
  ...props
}: AppInputProps) {
  const showError = Boolean(error);

  return (
    <View className={containerClassName}>
      {label ? (
        <Text className="mb-2 text-sm font-semibold text-neutral-800">
          {label}
          {required ? <Text className="text-red-500"> *</Text> : null}
        </Text>
      ) : null}
      <TextInput
        {...props}
        className={[
          'rounded-2xl border px-4 py-3 text-base text-neutral-900',
          showError ? 'border-red-400 bg-red-50' : 'border-neutral-200 bg-white',
          inputClassName,
        ]
          .filter(Boolean)
          .join(' ')}
        placeholderTextColor="#9CA3AF"
      />
      {showError ? (
        <Text className="mt-2 text-xs text-red-500">{error}</Text>
      ) : helperText ? (
        <Text className="mt-2 text-xs text-neutral-500">{helperText}</Text>
      ) : null}
    </View>
  );
}
