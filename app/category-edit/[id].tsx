import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { IMAGES_URL } from '@/constants/urls';
import { useGetCategoryByIdQuery, useUpdateCategoryMutation } from '@/services/categoryApi';
import { UploadableImage } from '@/types/ICategoryUpdateRequest';

type EditForm = {
  name: string;
  description: string;
};

type FieldKey = keyof EditForm;

const validateField = (field: FieldKey, value: string) => {
  const trimmed = value.trim();

  if (!trimmed) {
    return 'Поле обовʼязкове.';
  }

  if (field === 'name' && trimmed.length < 2) {
    return 'Назва має бути довшою.';
  }

  if (field === 'description' && trimmed.length < 8) {
    return 'Опис закороткий.';
  }

  return '';
};

const getFileMeta = (uri: string): UploadableImage => {
  const fileName = uri.split('/').pop() || `category-${Date.now()}.jpg`;
  const extension = fileName.split('.').pop()?.toLowerCase();
  const mimeType =
    extension === 'png' ? 'image/png' : extension === 'webp' ? 'image/webp' : 'image/jpeg';

  return {
    uri,
    name: fileName,
    type: mimeType,
  };
};

export default function EditCategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useGetCategoryByIdQuery(id ?? '', { skip: !id });
  const [updateCategory, { isLoading: isSaving }] = useUpdateCategoryMutation();

  const [form, setForm] = useState<EditForm>({ name: '', description: '' });
  const [selectedImage, setSelectedImage] = useState<UploadableImage | null>(null);
  const [touched, setTouched] = useState<Record<FieldKey, boolean>>({
    name: false,
    description: false,
  });
  const [errors, setErrors] = useState<Record<FieldKey, string>>({
    name: '',
    description: '',
  });
  const [submitError, setSubmitError] = useState('');

  const category = data?.data;

  useEffect(() => {
    if (category) {
      setForm({
        name: category.name,
        description: category.description,
      });
    }
  }, [category]);

  const updateField = (field: FieldKey, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    if (touched[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleBlur = (field: FieldKey) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, form[field]) }));
  };

  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Потрібен доступ', 'Дай доступ до галереї, щоб змінити фото.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(getFileMeta(result.assets[0].uri));
    }
  };

  const handleSubmit = async () => {
    if (!id) {
      setSubmitError('Не знайшла id категорії.');
      return;
    }

    const nextErrors: Record<FieldKey, string> = {
      name: validateField('name', form.name),
      description: validateField('description', form.description),
    };

    setErrors(nextErrors);
    setTouched({ name: true, description: true });
    setSubmitError('');

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    try {
      await updateCategory({
        id,
        name: form.name,
        description: form.description,
        image: selectedImage,
      }).unwrap();

      Alert.alert('Готово', 'Категорію оновлено.');
      router.back();
    } catch {
      setSubmitError('Щось пішло не так. Спробуй ще раз.');
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-neutral-50">
        <ActivityIndicator size="large" color="#171717" />
      </View>
    );
  }

  if (!category) {
    return (
      <View className="flex-1 items-center justify-center bg-neutral-50 px-6">
        <ThemedText type="title">Категорію не знайдено</ThemedText>
        <AppButton title="Назад" onPress={() => router.back()} className="mt-5 w-full" />
      </View>
    );
  }

  const previewUri = selectedImage?.uri ?? `${IMAGES_URL}/${category.image}`;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-neutral-50"
      behavior={Platform.select({ ios: 'padding', android: undefined })}
    >
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View>
          <ThemedText type="title">Редагування категорії</ThemedText>
          <ThemedText type="default" style={{ marginTop: 6 }}>
            Тут можна спокійно змінити назву, опис і фото. А можна фото не чіпати взагалі.
          </ThemedText>
        </View>

        <View className="mt-6 gap-5">
          <View>
            <ThemedText type="subtitle">Поточне фото</ThemedText>
            <Image
              source={{ uri: previewUri }}
              contentFit="cover"
              style={{ width: '100%', height: 240, borderRadius: 24, marginTop: 12 }}
            />
            <ThemedText type="default" style={{ marginTop: 10, color: '#737373' }}>
              {selectedImage
                ? 'Нове фото вже вибране, саме воно піде на оновлення.'
                : 'Фото не змінювали, лишиться поточне.'}
            </ThemedText>
          </View>

          <AppButton
            title={selectedImage ? 'Обрати інше фото' : 'Змінити фото'}
            onPress={handlePickImage}
            variant="ghost"
          />

          <AppInput
            label="Назва"
            placeholder="Назва категорії"
            required
            value={form.name}
            onChangeText={(value) => updateField('name', value)}
            onBlur={() => handleBlur('name')}
            error={touched.name ? errors.name : ''}
          />

          <AppInput
            label="Опис"
            placeholder="Опис категорії"
            required
            value={form.description}
            onChangeText={(value) => updateField('description', value)}
            onBlur={() => handleBlur('description')}
            error={touched.description ? errors.description : ''}
            multiline
            inputClassName="min-h-[110px]"
            textAlignVertical="top"
          />

          {submitError ? <ThemedText style={{ color: '#EF4444' }}>{submitError}</ThemedText> : null}

          <AppButton title="Зберегти зміни" onPress={handleSubmit} loading={isSaving} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
