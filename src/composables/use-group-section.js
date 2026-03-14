import { computed, unref } from 'vue';
import { useI18n } from 'vue-i18n';

export function getFieldsForGroup(group, passed = [], allFields = []) {
	const fieldsInGroup = allFields.filter((field) => field.meta?.group === group || (group === null && !field.meta));

	for (const field of fieldsInGroup) {
		if (field.meta?.special?.includes('group') && !passed.includes(field.meta.field)) {
			passed.push(field.meta.field);
			fieldsInGroup.push(...getFieldsForGroup(field.meta.field, passed, allFields));
		}
	}

	return fieldsInGroup;
}

export function getSectionFields(sectionField, allFields = []) {
	if (!sectionField) return [];

	const sectionFields = [Object.assign({}, sectionField, { hideLabel: true })];

	if (sectionField.meta?.special?.includes('group')) {
		sectionFields.push(...getFieldsForGroup(sectionField.meta.field, [], allFields));
	}

	return sectionFields;
}

export function useGroupSection({ field, fields, values, validationErrors }) {
	const { t } = useI18n();

	const fieldsInSection = computed(() => getSectionFields(unref(field), unref(fields) || []));

	const edited = computed(() => {
		const currentValues = unref(values);
		if (!currentValues || typeof currentValues !== 'object') return false;

		const editedFields = Object.keys(currentValues);
		return fieldsInSection.value.some((sectionField) => editedFields.includes(sectionField.field));
	});

	const validationMessage = computed(() => {
		const errors = unref(validationErrors) || [];
		const sectionFieldNames = new Set(fieldsInSection.value.map((sectionField) => sectionField.field));
		const validationError = errors.find((error) => sectionFieldNames.has(error.field));

		if (!validationError) return null;

		if (validationError.code === 'RECORD_NOT_UNIQUE') {
			return t('validationError.unique');
		}

		if (validationError.type) {
			return t(`validationError.${validationError.type}`, validationError);
		}

		return validationError.message || t('validationError.default');
	});

	return { fieldsInSection, edited, validationMessage };
}
