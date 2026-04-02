import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

import { AppButton } from '@/components/ui/app-button';
import { IMAGES_URL } from '@/constants/urls';
import { useGetCategoriesQuery } from '@/services/categoryApi';
import { ICategoryResponse } from '@/types/ICategoryResponse';

export default function HomeScreen() {
  const { data, isLoading, isFetching, refetch } = useGetCategoriesQuery();

  const categories = data?.data ?? [];

  return (
    <ScrollView className="flex-1 bg-neutral-100" contentContainerStyle={{ padding: 16 }}>
      <View className="mb-6">
        <Text className="text-3xl font-bold text-neutral-900">Категорії</Text>
        <Text className="mt-2 text-base text-neutral-600">
          Тут усе під контролем: дивимось список, відкриваємо редагування і міняємо що треба.
        </Text>
      </View>

      {isLoading ? (
        <View className="items-center justify-center rounded-3xl bg-white p-8">
          <ActivityIndicator size="large" color="#171717" />
          <Text className="mt-3 text-neutral-500">Тягну категорії, зачекай трішки.</Text>
        </View>
      ) : categories.length ? (
        <View className="gap-4">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </View>
      ) : (
        <View className="rounded-3xl bg-white p-6">
          <Text className="text-lg font-semibold text-neutral-900">Поки пусто</Text>
          <Text className="mt-2 text-neutral-500">
            Додай першу категорію або онови список трохи пізніше.
          </Text>
        </View>
      )}

      <AppButton
        title={isFetching ? 'Оновлюю...' : 'Оновити список'}
        onPress={() => refetch()}
        loading={isFetching && !isLoading}
        className="mt-6"
      />
    </ScrollView>
  );
}

type CategoryCardProps = {
  category: ICategoryResponse;
};

function CategoryCard({ category }: CategoryCardProps) {
  const editRoute = `/category-edit/${category.id}` as never;

  return (
    <Pressable
      className="overflow-hidden rounded-3xl bg-white"
      onPress={() => router.push(editRoute)}
    >
      <Image
        source={{ uri: `${IMAGES_URL}/${category.image}` }}
        contentFit="cover"
        style={{ width: '100%', height: 220 }}
      />

      <View className="p-4">
        <Text className="text-xl font-bold text-neutral-900">{category.name}</Text>
        <Text className="mt-2 text-sm leading-6 text-neutral-600">{category.description}</Text>

        <View className="mt-4">
          <AppButton
            title="Редагувати категорію"
            onPress={() => router.push(editRoute)}
          />
        </View>
      </View>
    </Pressable>
  );
}
