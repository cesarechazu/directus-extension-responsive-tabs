import { defineInterface } from '@directus/extensions-sdk';
import InterfaceComponent from './interface.vue';

const breakpointChoices = [
	{ text: 'Below sm (<576px)', value: 'sm' },
	{ text: 'Below md (<768px)', value: 'md' },
	{ text: 'Below lg (<992px)', value: 'lg' },
	{ text: 'Below xl (<1200px)', value: 'xl' },
	{ text: 'Below xxl (<1400px)', value: 'xxl' },
];

export default defineInterface({
	id: 'responsive-tabs',
	name: 'Responsive Tabs',
	description: 'Display grouped fields as tabs on desktop and switch to a configurable mobile layout.',
	icon: 'tab_group',
	component: InterfaceComponent,
	hideLabel: true,
	hideLoader: true,
	autoKey: true,
	types: ['alias'],
	localTypes: ['group'],
	group: 'group',
	options: [
		{
			field: 'mobile_mode',
			type: 'string',
			name: 'Mobile Mode',
			meta: {
				interface: 'select-dropdown',
				width: 'half',
				options: {
					choices: [
						{ text: 'Accordion', value: 'accordion' },
						{ text: 'Tabs', value: 'tabs' },
					],
				},
				note: 'Choose how sections render below the selected breakpoint.',
			},
			schema: {
				default_value: 'accordion',
			},
		},
		{
			field: 'responsive_breakpoint',
			type: 'string',
			name: 'Responsive Breakpoint',
			meta: {
				interface: 'select-dropdown',
				width: 'half',
				options: {
					choices: breakpointChoices,
				},
				note: 'Choose the viewport width where the interface switches from desktop tabs to the mobile layout.',
			},
			schema: {
				default_value: 'md',
			},
		},
		{
			field: 'accordion_multi_expand',
			type: 'boolean',
			name: 'Allow Multiple Sections Open',
			meta: {
				interface: 'boolean',
				width: 'half',
				note: 'Keep multiple sections open at the same time in accordion mode.',
			},
			schema: {
				default_value: false,
			},
		},
		{
			field: 'default_open_section',
			type: 'string',
			name: 'Default Open Section',
			meta: {
				interface: 'select-dropdown',
				width: 'half',
				options: {
					choices: [
						{ text: 'First Section', value: 'first' },
						{ text: 'Error Section', value: 'with-errors' },
						{ text: 'None', value: 'none' },
						{ text: 'Full', value: 'full' },
					],
				},
				note: 'Used on first render when there is no previous user-selected state to reuse. None and Full only apply in mobile accordion mode.',
			},
			schema: {
				default_value: 'first',
			},
		},
		{
			field: 'open_section_with_errors',
			type: 'boolean',
			name: 'Open Error Sections',
			meta: {
				interface: 'boolean',
				width: 'half',
				note: 'Automatically reveal the related section when validation errors appear.',
			},
			schema: {
				default_value: true,
			},
		},
		{
			field: 'stretch_to_full_width',
			type: 'boolean',
			name: 'Stretch to Full Width',
			meta: {
				interface: 'boolean',
				width: 'half',
				note: 'Make the group fill the available form width.',
			},
			schema: {
				default_value: false,
			},
		},
	],
});
