<script setup>
import { toRefs } from 'vue';
import { useGroupSection } from '../composables/use-group-section';

const props = defineProps({
	field: {
		type: Object,
		required: true,
	},
	fields: {
		type: Array,
		required: true,
	},
	values: {
		type: Object,
		required: true,
	},
	initialValues: {
		type: Object,
		required: true,
	},
	disabled: {
		type: Boolean,
		default: false,
	},
	batchMode: {
		type: Boolean,
		default: false,
	},
	batchActiveFields: {
		type: Array,
		default: () => [],
	},
	primaryKey: {
		type: [String, Number],
		required: true,
	},
	loading: {
		type: Boolean,
		default: false,
	},
	validationErrors: {
		type: Array,
		default: () => [],
	},
	group: {
		type: String,
		required: true,
	},
	direction: {
		type: String,
		default: null,
	},
	collabContext: {
		type: Object,
		default: null,
	},
	mode: {
		type: String,
		default: 'tabs',
	},
	panelId: {
		type: String,
		required: true,
	},
	triggerId: {
		type: String,
		required: true,
	},
});

defineEmits(['apply']);

const { fieldsInSection } = useGroupSection(toRefs(props));
</script>

<template>
	<div
		:id="panelId"
		class="section-panel"
		:class="mode"
		:role="mode === 'tabs' ? 'tabpanel' : 'region'"
		:aria-labelledby="triggerId"
	>
		<v-form
			:initial-values="initialValues"
			:fields="fieldsInSection"
			:model-value="values"
			:primary-key="primaryKey"
			:group="group"
			:validation-errors="validationErrors"
			:loading="loading"
			:batch-mode="batchMode"
			:disabled="disabled"
			:direction="direction"
			:collab-context="collabContext"
			:show-no-visible-fields="false"
			:show-validation-errors="false"
			@update:model-value="$emit('apply', $event)"
		/>
	</div>
</template>

<style scoped>
.section-panel {
	margin-top: var(--theme--form--row-gap);
}

.section-panel.tabs {
	padding-left: 15px;
	padding-right: 15px;
}

.section-panel.accordion {
	padding-left: 15px;
	padding-right: 15px;
}
</style>
