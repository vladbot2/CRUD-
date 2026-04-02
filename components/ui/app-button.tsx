import { ActivityIndicator, Pressable, Text, View } from 'react-native';

type AppButtonProps = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'ghost';
  className?: string;
};

export function AppButton({
  title,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  className,
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const base =
    variant === 'primary'
      ? 'bg-neutral-900'
      : 'bg-transparent border border-neutral-300';
  const textColor = variant === 'primary' ? 'text-white' : 'text-neutral-900';
  const spinnerColor = variant === 'primary' ? '#FFFFFF' : '#111827';

  return (
    <Pressable
      className={[
        'rounded-2xl px-5 py-4 active:opacity-80',
        base,
        isDisabled ? 'opacity-50' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      onPress={onPress}
      disabled={isDisabled}
    >
      <View className="flex-row items-center justify-center gap-2">
        {loading ? <ActivityIndicator size="small" color={spinnerColor} /> : null}
        <Text className={['text-base font-semibold', textColor].join(' ')}>
          {title}
        </Text>
      </View>
    </Pressable>
  );
}
