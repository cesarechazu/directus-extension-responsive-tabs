<script setup>
import { computed, toRefs } from 'vue';
import { useI18n } from 'vue-i18n';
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
	validationErrors: {
		type: Array,
		default: () => [],
	},
	kind: {
		type: String,
		default: 'tab',
	},
	active: {
		type: Boolean,
		default: false,
	},
	expanded: {
		type: Boolean,
		default: false,
	},
	triggerId: {
		type: String,
		required: true,
	},
	panelId: {
		type: String,
		required: true,
	},
});

defineEmits(['click']);

const { edited, validationMessage } = useGroupSection(toRefs(props));
const { t } = useI18n();

const label = computed(() => props.field.name || props.field.field || 'Section');
</script>

<template>
	<button
		type="button"
		class="section-trigger"
		:class="[kind, { active, expanded }]"
		:id="triggerId"
		:role="kind === 'tab' ? 'tab' : undefined"
		:aria-selected="kind === 'tab' ? String(active) : undefined"
		:aria-controls="panelId"
		:aria-expanded="kind === 'accordion' ? String(expanded) : undefined"
		@click="$emit('click')"
	>
		<span class="section-trigger-start">
			<span v-if="edited" v-tooltip="t('edited')" class="edit-dot"></span>
			<v-icon v-if="field.meta?.icon" :name="field.meta.icon" class="field-icon" small />
			<span class="field-name">{{ label }}</span>
		</span>

		<span class="section-trigger-end">
			<v-icon v-if="validationMessage" v-tooltip="validationMessage" class="warning-icon" name="error" small />
			<v-icon
				v-if="kind === 'accordion'"
				class="chevron-icon"
				:class="{ expanded }"
				name="expand_more"
				small
			/>
		</span>
	</button>
</template>

<style scoped>
.section-trigger {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	width: 100%;
	border: 1px solid transparent;
	border-radius: var(--theme--border-radius);
	background: transparent;
	color: var(--theme--foreground);
	cursor: pointer;
	transition:
		background-color var(--fast) var(--transition),
		border-color var(--fast) var(--transition),
		color var(--fast) var(--transition);
}

.section-trigger:hover {
	color: var(--theme--foreground-accent);
}

.section-trigger:focus-visible {
	outline: 2px solid var(--theme--primary);
	outline-offset: 2px;
}

.section-trigger.tab {
	width: auto;
	flex: 0 0 auto;
	padding: 10px 14px;
	background: transparent;
}

.section-trigger.tab.active {
	background: var(--theme--background-accent);
	border-color: var(--theme--background-accent);
	color: var(--theme--foreground-accent);
}

.section-trigger.accordion {
	width: 100%;
	padding: 18px 12px;
	background: var(--theme--background-subdued);
	border-color: transparent;
	box-shadow: none;
	border-radius: 0;
}

.section-trigger.accordion.expanded {
	background: var(--theme--background-subdued);
	border-color: transparent;
}

.section-trigger-start,
.section-trigger-end {
	display: inline-flex;
	align-items: center;
	gap: 8px;
	min-width: 0;
}

.field-name {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-weight: 600;
}

.section-trigger.accordion .field-name {
	font-size: 1.125rem;
	line-height: 1.4;
}

.field-icon,
.warning-icon,
.chevron-icon {
	flex: 0 0 auto;
}

.warning-icon {
	color: var(--theme--danger);
}

.chevron-icon {
	transition: transform var(--fast) var(--transition);
}

.chevron-icon.expanded {
	transform: rotate(180deg);
}

.edit-dot {
	display: inline-block;
	width: 6px;
	height: 6px;
	border-radius: 999px;
	background: var(--theme--foreground-subdued);
}

.section-trigger.active .edit-dot,
.section-trigger.expanded .edit-dot,
.section-trigger:hover .edit-dot {
	background: var(--theme--foreground);
}
</style>
