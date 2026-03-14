<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import SectionPanel from './components/SectionPanel.vue';
import SectionTrigger from './components/SectionTrigger.vue';
import { getSectionFields } from './composables/use-group-section';

const BREAKPOINT_MAX_WIDTH = {
	sm: 575.98,
	md: 767.98,
	lg: 991.98,
	xl: 1199.98,
	xxl: 1399.98,
};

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
	badge: {
		type: String,
		default: null,
	},
	rawEditorEnabled: {
		type: Boolean,
		default: false,
	},
	direction: {
		type: String,
		default: null,
	},
	collabContext: {
		type: Object,
		default: null,
	},
	mobile_mode: {
		type: String,
		default: 'accordion',
	},
	responsive_breakpoint: {
		type: String,
		default: 'md',
	},
	accordion_multi_expand: {
		type: Boolean,
		default: false,
	},
	default_open_section: {
		type: String,
		default: 'first',
	},
	open_section_with_errors: {
		type: Boolean,
		default: true,
	},
	stretch_to_full_width: {
		type: Boolean,
		default: false,
	},
});

const emit = defineEmits(['apply']);

const isMobile = ref(false);
const activeIndex = ref(null);
const openIndexes = ref([]);
const initialized = ref(false);

let mediaQueryList = null;
let removeMediaQueryListener = null;

const sections = computed(() => {
	return (props.fields || []).filter((groupField) => {
		return groupField.meta?.group === props.field.meta?.field && groupField.meta?.hidden !== true;
	});
});

const sectionFieldNames = computed(() => {
	return sections.value.map((section) => {
		return new Set(getSectionFields(section, props.fields || []).map((sectionField) => sectionField.field));
	});
});

const errorSectionIndexes = computed(() => {
	const errors = props.validationErrors || [];
	const matchedIndexes = [];

	sectionFieldNames.value.forEach((fieldNames, index) => {
		if (errors.some((error) => fieldNames.has(error.field))) {
			matchedIndexes.push(index);
		}
	});

	return matchedIndexes;
});

const currentMode = computed(() => (isMobile.value ? props.mobile_mode || 'accordion' : 'tabs'));
const activeSection = computed(() => {
	if (activeIndex.value === null) return null;
	return sections.value[activeIndex.value] || null;
});

watch(
	() => props.responsive_breakpoint,
	() => {
		setupResponsiveWatcher();
	},
	{ immediate: true }
);

watch(
	sections,
	() => {
		if (sections.value.length === 0) {
			activeIndex.value = null;
			openIndexes.value = [];
			initialized.value = false;
			return;
		}

		if (initialized.value === false) {
			initializeState();
			return;
		}

		reconcileState();
	},
	{ immediate: true, deep: true }
);

watch(currentMode, (nextMode, previousMode) => {
	if (!sections.value.length) return;
	if (initialized.value === false) {
		initializeState();
		return;
	}

	if (nextMode === previousMode) return;

	const preferredIndex = getPreferredSectionIndex();

	if (nextMode === 'tabs') {
		activeIndex.value = clampIndex(preferredIndex ?? resolveDefaultIndex('tabs'));
		openIndexes.value = activeIndex.value === null ? [] : [activeIndex.value];
		return;
	}

	activeIndex.value = clampIndex(preferredIndex ?? resolveDefaultIndex('tabs'));
	openIndexes.value = activeIndex.value === null ? [] : [activeIndex.value];
});

watch(
	errorSectionIndexes,
	(nextIndexes, previousIndexes) => {
		if (props.open_section_with_errors === false || nextIndexes.length === 0) return;
		if (sameIndexes(nextIndexes, previousIndexes)) return;
		if (initialized.value === false) return;

		activeIndex.value = nextIndexes[0];
		openIndexes.value = props.accordion_multi_expand ? nextIndexes.slice() : [nextIndexes[0]];
	},
	{ deep: true }
);

onBeforeUnmount(() => {
	cleanupResponsiveWatcher();
});

function cleanupResponsiveWatcher() {
	if (removeMediaQueryListener) {
		removeMediaQueryListener();
		removeMediaQueryListener = null;
	}

	mediaQueryList = null;
}

function setupResponsiveWatcher() {
	cleanupResponsiveWatcher();

	if (typeof window === 'undefined') return;

	const breakpoint = BREAKPOINT_MAX_WIDTH[props.responsive_breakpoint] || BREAKPOINT_MAX_WIDTH.md;
	mediaQueryList = window.matchMedia(`(max-width: ${breakpoint}px)`);

	const handleChange = (event) => {
		isMobile.value = event.matches;
	};

	isMobile.value = mediaQueryList.matches;

	if (typeof mediaQueryList.addEventListener === 'function') {
		mediaQueryList.addEventListener('change', handleChange);
		removeMediaQueryListener = () => mediaQueryList?.removeEventListener('change', handleChange);
		return;
	}

	mediaQueryList.addListener(handleChange);
	removeMediaQueryListener = () => mediaQueryList?.removeListener(handleChange);
}

function sameIndexes(nextIndexes = [], previousIndexes = []) {
	return JSON.stringify(nextIndexes) === JSON.stringify(previousIndexes);
}

function clampIndex(index) {
	if (!Number.isInteger(index)) return null;
	if (index < 0 || index >= sections.value.length) return null;
	return index;
}

function normalizeIndexes(indexes = []) {
	return [...new Set(indexes.map((index) => clampIndex(index)).filter((index) => index !== null))].sort((left, right) => {
		return left - right;
	});
}

function resolveDefaultIndex(mode = currentMode.value) {
	if (sections.value.length === 0) return null;

	if (props.default_open_section === 'with-errors') {
		return errorSectionIndexes.value[0] ?? 0;
	}

	if (props.default_open_section === 'full') {
		return 0;
	}

	if (props.default_open_section === 'none') {
		return mode === 'accordion' ? null : 0;
	}

	return 0;
}

function buildDefaultAccordionIndexes() {
	if (props.open_section_with_errors && errorSectionIndexes.value.length > 0) {
		return props.accordion_multi_expand ? errorSectionIndexes.value.slice() : [errorSectionIndexes.value[0]];
	}

	if (props.default_open_section === 'full') {
		return sections.value.map((_, index) => index);
	}

	const defaultIndex = resolveDefaultIndex('accordion');
	return defaultIndex === null ? [] : [defaultIndex];
}

function initializeState() {
	if (sections.value.length === 0) return;

	initialized.value = true;

	if (currentMode.value === 'accordion') {
		openIndexes.value = buildDefaultAccordionIndexes();
		activeIndex.value = openIndexes.value[0] ?? resolveDefaultIndex('tabs');
		return;
	}

	activeIndex.value =
		props.open_section_with_errors && errorSectionIndexes.value.length > 0
			? errorSectionIndexes.value[0]
			: resolveDefaultIndex('tabs');

	openIndexes.value = activeIndex.value === null ? [] : [activeIndex.value];
}

function reconcileState() {
	activeIndex.value = clampIndex(activeIndex.value);
	openIndexes.value = normalizeIndexes(openIndexes.value);

	if (currentMode.value === 'tabs') {
		if (activeIndex.value === null) {
			activeIndex.value = resolveDefaultIndex('tabs');
		}

		openIndexes.value = activeIndex.value === null ? [] : [activeIndex.value];
		return;
	}

	if (openIndexes.value.length === 0 && props.default_open_section !== 'none') {
		const fallbackIndex = resolveDefaultIndex('accordion');
		openIndexes.value = fallbackIndex === null ? [] : [fallbackIndex];
	}

	if (activeIndex.value === null) {
		activeIndex.value = openIndexes.value[0] ?? resolveDefaultIndex('tabs');
	}
}

function getPreferredSectionIndex() {
	return clampIndex(openIndexes.value[0] ?? activeIndex.value);
}

function getTriggerId(index) {
	return `responsive-tabs-trigger-${props.field.field}-${index}`;
}

function getPanelId(index) {
	return `responsive-tabs-panel-${props.field.field}-${index}`;
}

function isSectionOpen(index) {
	return openIndexes.value.includes(index);
}

function selectTab(index) {
	activeIndex.value = clampIndex(index);
	openIndexes.value = activeIndex.value === null ? [] : [activeIndex.value];
}

function toggleSection(index) {
	const normalizedIndex = clampIndex(index);
	if (normalizedIndex === null) return;

	activeIndex.value = normalizedIndex;

	if (props.accordion_multi_expand) {
		openIndexes.value = isSectionOpen(normalizedIndex)
			? openIndexes.value.filter((openIndex) => openIndex !== normalizedIndex)
			: normalizeIndexes([...openIndexes.value, normalizedIndex]);
		return;
	}

	openIndexes.value = isSectionOpen(normalizedIndex) ? [] : [normalizedIndex];
}
</script>

<template>
	<div
		class="responsive-tabs-interface"
		:class="[
			currentMode,
			{
				fill: stretch_to_full_width,
			},
		]"
	>
		<div v-if="currentMode === 'tabs'" class="tab-list" role="tablist" aria-label="Responsive sections">
			<section-trigger
				v-for="(section, index) in sections"
				:key="section.field"
				:field="section"
				:fields="fields"
				:values="values"
				:validation-errors="validationErrors"
				:active="index === activeIndex"
				:expanded="index === activeIndex"
				kind="tab"
				:trigger-id="getTriggerId(index)"
				:panel-id="getPanelId(index)"
				@click="selectTab(index)"
			/>
		</div>

		<section-panel
			v-if="currentMode === 'tabs' && activeSection"
			:key="activeSection.field"
			:field="activeSection"
			:fields="fields"
			:values="values"
			:initial-values="initialValues"
			:disabled="disabled"
			:batch-mode="batchMode"
			:batch-active-fields="batchActiveFields"
			:primary-key="primaryKey"
			:loading="loading"
			:validation-errors="validationErrors"
			:group="field.meta.field"
			:direction="direction"
			:collab-context="collabContext"
			mode="tabs"
			:trigger-id="getTriggerId(activeIndex)"
			:panel-id="getPanelId(activeIndex)"
			@apply="emit('apply', $event)"
		/>

		<div v-if="currentMode === 'accordion'" class="accordion-list">
			<div v-for="(section, index) in sections" :key="section.field" class="accordion-item">
				<section-trigger
					:field="section"
					:fields="fields"
					:values="values"
					:validation-errors="validationErrors"
					:active="isSectionOpen(index)"
					:expanded="isSectionOpen(index)"
					kind="accordion"
					:trigger-id="getTriggerId(index)"
					:panel-id="getPanelId(index)"
					@click="toggleSection(index)"
				/>

				<section-panel
					v-if="isSectionOpen(index)"
					:field="section"
					:fields="fields"
					:values="values"
					:initial-values="initialValues"
					:disabled="disabled"
					:batch-mode="batchMode"
					:batch-active-fields="batchActiveFields"
					:primary-key="primaryKey"
					:loading="loading"
					:validation-errors="validationErrors"
					:group="field.meta.field"
					:direction="direction"
					:collab-context="collabContext"
					mode="accordion"
					:trigger-id="getTriggerId(index)"
					:panel-id="getPanelId(index)"
					@apply="emit('apply', $event)"
				/>
			</div>
		</div>
	</div>
</template>

<style scoped>
.responsive-tabs-interface {
	width: 100%;
}

.responsive-tabs-interface.fill {
	grid-column: 1 / -1;
	width: 100%;
}

.tab-list {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	padding: 4px;
	border-radius: var(--theme--border-radius);
	background: var(--theme--background-subdued);
}

.accordion-list {
	display: grid;
	gap: 4px;
}

.accordion-item {
	padding: 0;
	border-top: var(--theme--border-width) solid var(--theme--border-color-subdued);
	border-bottom: var(--theme--border-width) solid var(--theme--border-color-subdued);
	border-radius: 0;
	background: var(--theme--background-subdued);
}
</style>
