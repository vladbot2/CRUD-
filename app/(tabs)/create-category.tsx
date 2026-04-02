import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { useCreateCategoryMutation } from '@/services/categoryApi';
import { UploadableImage } from '@/types/ICategoryUpdateRequest';

type CategoryForm = {
  name: string;
  description: string;
};

type FieldKey = keyof CategoryForm;

const initialForm: CategoryForm = {
  name: '',
  description: '',
};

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

export default function CreateCategoryScreen() {
  const [form, setForm] = useState<CategoryForm>(initialForm);
  const [image, setImage] = useState<UploadableImage | null>(null);
  const [touched, setTouched] = useState<Record<FieldKey, boolean>>({
    name: false,
    description: false,
  });
  const [errors, setErrors] = useState<Record<FieldKey, string>>({
    name: '',
    description: '',
  });
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const [createCategory, { isLoading }] = useCreateCategoryMutation();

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
      Alert.alert('Потрібен доступ', 'Дай доступ до галереї, щоб обрати фото.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(getFileMeta(result.assets[0].uri));
    }
  };

  const handleSubmit = async () => {
    const nextErrors: Record<FieldKey, string> = {
      name: validateField('name', form.name),
      description: validateField('description', form.description),
    };

    setErrors(nextErrors);
    setTouched({ name: true, description: true });
    setSubmitError('');
    setSubmitSuccess('');

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    if (!image) {
      setSubmitError('Додай фото категорії.');
      return;
    }

    try {
      await createCategory({
        name: form.name,
        description: form.description,
        image: image ?? undefined,
      }).unwrap();

      setForm(initialForm);
      setImage(null);
      setTouched({ name: false, description: false });
      setSubmitSuccess('Категорію створено.');
    } catch {
      setSubmitError('Не вийшло створити категорію. Спробуй ще раз.');
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-neutral-50"
      behavior={Platform.select({ ios: 'padding', android: undefined })}
    >
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View>
          <ThemedText type="title">Створення категорії</ThemedText>
          <ThemedText type="default" style={{ marginTop: 6 }}>
            Заповнюй поля, додавай фото і буде гарно.
          </ThemedText>
        </View>

        <View className="mt-6 gap-5">
          <AppInput
            label="Назва"
            placeholder="Наприклад: Напої"
            required
            value={form.name}
            onChangeText={(value) => updateField('name', value)}
            onBlur={() => handleBlur('name')}
            error={touched.name ? errors.name : ''}
          />

          <AppInput
            label="Опис"
            placeholder="Коротенький опис..."
            required
            value={form.description}
            onChangeText={(value) => updateField('description', value)}
            onBlur={() => handleBlur('description')}
            error={touched.description ? errors.description : ''}
            multiline
            inputClassName="min-h-[110px]"
            textAlignVertical="top"
          />

          <View className="gap-3">
            <AppButton
              title={image ? 'Замінити фото' : 'Обрати фото'}
              onPress={handlePickImage}
              variant="ghost"
            />

            {image ? (
              <Image
                source={{ uri: image.uri }}
                contentFit="cover"
                style={{ width: '100%', height: 220, borderRadius: 24 }}
              />
            ) : (
              <ThemedText type="default" style={{ color: '#737373' }}>
                Фото ще не вибране.
              </ThemedText>
            )}
          </View>

          {submitError ? (
            <ThemedText style={{ color: '#EF4444' }}>{submitError}</ThemedText>
          ) : submitSuccess ? (
            <ThemedText style={{ color: '#16A34A' }}>{submitSuccess}</ThemedText>
          ) : null}

          <AppButton title="Створити категорію" onPress={handleSubmit} loading={isLoading} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
