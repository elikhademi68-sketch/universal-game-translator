/** Reusable form primitives: labels, inputs, validation and disabled states. */
import { h } from './dom.js';

export function field({ id, label, hint, error, required = false, control, extra }) {
  const wrapper = h('div', { class: 'field' });
  if (label) wrapper.appendChild(h('label', { for: id }, required ? `${label} *` : label));
  wrapper.appendChild(control);
  if (hint) wrapper.appendChild(h('p', { class: 'hint' }, hint));
  if (error) wrapper.appendChild(h('p', { class: 'error', role: 'alert' }, error));
  if (extra) wrapper.appendChild(extra);
  return wrapper;
}

export function textField({
  id,
  label,
  value = '',
  type = 'text',
  placeholder = '',
  hint,
  error,
  required = false,
  disabled = false,
  onInput,
  onChange,
  autocomplete = 'off',
  extra
}) {
  const control = h('input', {
    id,
    type,
    value: value === null || value === undefined ? '' : String(value),
    placeholder,
    disabled,
    required,
    autocomplete,
    dir: 'auto',
    'aria-invalid': error ? 'true' : null
  });
  if (onInput) control.addEventListener('input', (event) => onInput(event.target.value, event));
  if (onChange) control.addEventListener('change', (event) => onChange(event.target.value, event));
  return field({ id, label, hint, error, required, control, extra });
}

export function textareaField({
  id,
  label,
  value = '',
  placeholder = '',
  hint,
  error,
  rows = 3,
  disabled = false,
  onInput,
  required = false
}) {
  const control = h('textarea', {
    id,
    rows,
    placeholder,
    disabled,
    required,
    dir: 'auto',
    'aria-invalid': error ? 'true' : null
  });
  control.value = value;
  if (onInput) control.addEventListener('input', (event) => onInput(event.target.value, event));
  return field({ id, label, hint, error, required, control });
}

export function selectField({
  id,
  label,
  value,
  options,
  onChange,
  hint,
  error,
  required = false,
  disabled = false,
  placeholder
}) {
  const select = h('select', {
    id,
    disabled,
    required,
    'aria-invalid': error ? 'true' : null
  });
  if (placeholder) select.appendChild(h('option', { value: '' }, placeholder));

  const optionElement = (option) =>
    h(
      'option',
      {
        value: String(option.value),
        selected: String(option.value) === String(value),
        disabled: option.disabled || null
      },
      option.label
    );

  for (const option of options) {
    if (option.group) {
      const group = h('optgroup', { label: option.group });
      for (const item of option.items) group.appendChild(optionElement(item));
      select.appendChild(group);
    } else {
      select.appendChild(optionElement(option));
    }
  }

  if (value !== undefined && value !== null) select.value = String(value);
  if (onChange) select.addEventListener('change', (event) => onChange(event.target.value, event));
  return field({ id, label, hint, error, required, control: select });
}

export function checkboxField({
  id,
  label,
  checked = false,
  hint,
  error,
  disabled = false,
  onChange
}) {
  const control = h('input', { id, type: 'checkbox', checked, disabled });
  if (onChange) control.addEventListener('change', (event) => onChange(event.target.checked, event));
  const wrapper = h('div', { class: 'field field--checkbox' });
  wrapper.appendChild(h('label', { for: id, class: 'checkbox-label' }, control, h('span', {}, label)));
  if (hint) wrapper.appendChild(h('p', { class: 'hint' }, hint));
  if (error) wrapper.appendChild(h('p', { class: 'error', role: 'alert' }, error));
  return wrapper;
}

export function rangeField({
  id,
  label,
  value = 0,
  min = 0,
  max = 100,
  step = 1,
  hint,
  disabled = false,
  format,
  onInput
}) {
  const render = (raw) => (format ? format(Number(raw)) : `${raw}%`);
  const control = h('div', { class: 'range-control' },
    h('input', {
      id,
      type: 'range',
      min,
      max,
      step,
      value,
      disabled
    }),
    h('output', { for: id, class: 'range-output' }, render(value))
  );
  const input = control.querySelector('input');
  input.addEventListener('input', (event) => {
    const output = control.querySelector('output');
    if (output) output.textContent = render(event.target.value);
    if (onInput) onInput(Number(event.target.value), event);
  });
  return field({ id, label, control, hint });
}

export function radioGroup({ id, name, label, value, options, onChange, hint }) {
  const control = h(
    'div',
    {
      class: 'radio-group',
      role: 'radiogroup',
      'aria-labelledby': `${id}-legend`
    },
    options.map((option) =>
      h(
        'label',
        { class: 'radio-label', for: `${id}-${option.value}` },
        h('input', {
          id: `${id}-${option.value}`,
          type: 'radio',
          name,
          value: option.value,
          checked: option.value === value,
          on: { change: () => onChange && onChange(option.value) }
        }),
        h('span', {}, option.label)
      )
    )
  );

  const wrapper = h('div', { class: 'field field--radio' });
  if (label) {
    wrapper.appendChild(
      h('p', { class: 'field-label', id: `${id}-legend` }, label)
    );
  }
  wrapper.appendChild(control);
  if (hint) wrapper.appendChild(h('p', { class: 'hint' }, hint));
  return wrapper;
}

export function button({
  label,
  onClick,
  disabled = false,
  variant,
  type = 'button',
  title,
  ariaLabel,
  ariaPressed,
  ariaExpanded
}) {
  return h(
    'button',
    {
      type,
      class: variant ? `button button--${variant}` : 'button',
      disabled,
      title,
      'aria-label': ariaLabel || null,
      'aria-pressed': ariaPressed === undefined ? null : String(ariaPressed),
      'aria-expanded': ariaExpanded === undefined ? null : String(ariaExpanded),
      on: { click: onClick }
    },
    label
  );
}

export function buttonRow(buttons) {
  return h('div', { class: 'button-row' }, buttons.filter(Boolean));
}

export function formActions(buttons) {
  return h('div', { class: 'form-actions' }, buttons.filter(Boolean));
}
