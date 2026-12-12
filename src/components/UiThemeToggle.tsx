import type { UiThemePref } from '../hooks/store'
import { Icon } from './ui/icons'
import { IconButton, Segmented } from './ui/primitives'

/** Tool (not email) theme: light / dark / follow system. */
export function UiThemeToggle({ value, onChange, compact }: { value: UiThemePref; onChange: (v: UiThemePref) => void; compact?: boolean }) {
  if (compact) {
    const next: Record<UiThemePref, UiThemePref> = { light: 'dark', dark: 'system', system: 'light' }
    const icon = value === 'light' ? <Icon.Sun /> : value === 'dark' ? <Icon.Moon /> : <Icon.Monitor />
    return (
      <IconButton label={`Interface theme: ${value} (click to change)`} onClick={() => onChange(next[value])}>
        {icon}
      </IconButton>
    )
  }
  return (
    <Segmented
      label="Interface theme"
      size="sm"
      value={value}
      onChange={onChange}
      options={[
        { value: 'light', label: <Icon.Sun size={16} />, title: 'Light interface' },
        { value: 'dark', label: <Icon.Moon size={16} />, title: 'Dark interface' },
        { value: 'system', label: <Icon.Monitor size={16} />, title: 'Match system' },
      ]}
    />
  )
}
