import React from 'react'
import { useInput, useTranslate } from 'react-admin'
import {
  Button,
  Chip,
  FormControlLabel,
  FormHelperText,
  IconButton,
  MenuItem,
  Switch,
  TextField,
  Typography,
} from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'
import Rating from '@material-ui/lab/Rating'
import AddIcon from '@material-ui/icons/Add'
import DeleteIcon from '@material-ui/icons/Delete'
import {
  buildRule,
  defaultValue,
  FIELDS,
  getMatch,
  isDays,
  isEditable,
  OPERATORS,
  parseRule,
  PRESETS,
  SORTS,
  validateRules,
} from './smartRules'

const useStyles = makeStyles((theme) => ({
  root: { maxWidth: 760, margin: theme.spacing(1, 0, 2) },
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing(1),
    margin: theme.spacing(1.5, 0),
  },
  select: { minWidth: 160 },
  number: { width: 110 },
}))

const Select = ({ options, ...props }) => {
  const classes = useStyles()
  return (
    <TextField
      select
      size="small"
      variant="outlined"
      className={classes.select}
      {...props}
    >
      {options.map(([value, label]) => (
        <MenuItem key={value} value={value}>
          {label}
        </MenuItem>
      ))}
    </TextField>
  )
}

const ValueInput = ({ rule, name, onChange }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const { field, type, operator, value } = rule
  const label = translate('resources.playlist.smart.value')

  if (type === 'boolean') {
    return (
      <Select
        inputProps={{ 'aria-label': label }}
        value={String(value)}
        onChange={(e) => onChange(e.target.value === 'true')}
        options={[
          ['true', translate('ra.boolean.true')],
          ['false', translate('ra.boolean.false')],
        ]}
      />
    )
  }
  if (field === 'rating' && operator !== 'inTheRange') {
    return (
      <Rating
        name={name}
        value={Number(value)}
        onChange={(_, stars) => onChange(stars ?? 0)}
      />
    )
  }

  const numeric = type === 'number' || isDays(operator)
  const input = (current, change, key) => (
    <TextField
      key={key}
      size="small"
      variant="outlined"
      type={numeric ? 'number' : type === 'date' ? 'date' : 'text'}
      className={numeric ? classes.number : undefined}
      inputProps={{ 'aria-label': label, ...(numeric && { min: 0 }) }}
      value={current}
      onChange={({ target }) =>
        change(
          numeric && target.value !== '' ? Number(target.value) : target.value,
        )
      }
    />
  )
  if (operator === 'inTheRange') {
    return value.map((current, i) =>
      input(
        current,
        (next) => onChange(value.map((v, j) => (i === j ? next : v))),
        i,
      ),
    )
  }
  return (
    <>
      {input(value, onChange)}
      {isDays(operator) && (
        <Typography>{translate('resources.playlist.smart.days')}</Typography>
      )}
    </>
  )
}

const RulesEditor = ({ rules, onChange }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const t = (key) => translate(`resources.playlist.smart.${key}`)
  const fieldLabel = (field) =>
    translate(`resources.song.fields.${FIELDS[field].label}`)

  const match = getMatch(rules)
  const list = rules[match] || []
  const setList = (next, nextMatch = match) => {
    const { all, any, ...rest } = rules
    onChange({ ...rest, [nextMatch]: next })
  }
  const setRule = (index, rule) =>
    setList(list.map((old, i) => (i === index ? rule : old)))
  const setOption = (key, value) => {
    const { [key]: _, ...rest } = rules
    onChange(value ? { ...rest, [key]: value } : rest)
  }

  // Older rule files can have the direction in "order"
  const sort =
    rules.order === 'desc' && rules.sort
      ? rules.sort.startsWith('-')
        ? rules.sort.slice(1)
        : `-${rules.sort}`
      : rules.sort || 'title'
  const sortLabel = (value) => {
    if (value === 'random') return t('random')
    const field = FIELDS[value.replace(/^-/, '')]
    if (!field) return value
    const label = translate(`resources.song.fields.${field.label}`)
    return value.startsWith('-') ? `${label} ↓` : `${label} ↑`
  }

  return (
    <>
      <Select
        value={match}
        inputProps={{ 'aria-label': t('match') }}
        onChange={(e) => setList(list, e.target.value)}
        options={[
          ['all', t('matchAll')],
          ['any', t('matchAny')],
        ]}
      />
      {list.map((raw, index) => {
        const rule = parseRule(raw)
        const { field, type, operator, value } = rule
        return (
          <div className={classes.row} key={index}>
            <Select
              value={field}
              inputProps={{ 'aria-label': t('field') }}
              onChange={({ target }) => {
                const next = FIELDS[target.value].type
                const op = OPERATORS[next][0]
                setRule(
                  index,
                  buildRule(target.value, op, defaultValue(next, op)),
                )
              }}
              options={Object.keys(FIELDS).map((f) => [f, fieldLabel(f)])}
            />
            <Select
              value={operator}
              inputProps={{ 'aria-label': t('operator') }}
              onChange={({ target }) => {
                const op = target.value
                // Days, dates and ranges do not fit another operator
                const keep =
                  type !== 'date' &&
                  (op === 'inTheRange') === (operator === 'inTheRange')
                setRule(
                  index,
                  buildRule(field, op, keep ? value : defaultValue(type, op)),
                )
              }}
              options={OPERATORS[type].map((op) => [op, t(`operators.${op}`)])}
            />
            <ValueInput
              rule={rule}
              name={`smart-rule-${index}`}
              onChange={(next) =>
                setRule(index, buildRule(field, operator, next))
              }
            />
            <IconButton
              size="small"
              title={translate('ra.action.remove')}
              onClick={() => setList(list.filter((_, i) => i !== index))}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </div>
        )
      })}
      <Button
        startIcon={<AddIcon />}
        onClick={() => setList([...list, buildRule('rating', 'gt', 3)])}
      >
        {t('addRule')}
      </Button>
      <div className={classes.row}>
        <Select
          id="smart-sort"
          label={t('sort')}
          value={sort}
          onChange={({ target }) => {
            const { order, ...rest } = rules
            onChange({ ...rest, sort: target.value })
          }}
          options={[...new Set([...SORTS, sort])].map((value) => [
            value,
            sortLabel(value),
          ])}
        />
        <TextField
          size="small"
          variant="outlined"
          type="number"
          id="smart-limit"
          label={t('limit')}
          className={classes.number}
          inputProps={{ min: 1 }}
          value={rules.limit || ''}
          onChange={(e) => setOption('limit', Number(e.target.value))}
        />
      </div>
    </>
  )
}

// Edits the rules of a smart playlist. With `optional` they can be switched on and off.
const SmartPlaylistInput = ({ optional, readOnly }) => {
  const classes = useStyles()
  const translate = useTranslate()
  const {
    input: { value: rules, onChange },
    meta: { error, submitFailed },
  } = useInput({ source: 'rules', validate: validateRules })

  return (
    <div className={classes.root}>
      {optional ? (
        <FormControlLabel
          control={
            <Switch
              color="primary"
              checked={!!rules}
              onChange={(e) =>
                onChange(e.target.checked ? PRESETS.topRated : undefined)
              }
            />
          }
          label={translate('resources.playlist.smart.name')}
        />
      ) : (
        <Typography variant="h6">
          {translate('resources.playlist.smart.name')}
        </Typography>
      )}
      {rules && optional && (
        <div className={classes.row}>
          {Object.entries(PRESETS).map(([key, preset]) => (
            <Chip
              key={key}
              label={translate(`resources.playlist.smart.presets.${key}`)}
              color={rules === preset ? 'primary' : 'default'}
              onClick={() => onChange(preset)}
            />
          ))}
        </div>
      )}
      {rules &&
        (!readOnly && isEditable(rules) ? (
          <RulesEditor rules={rules} onChange={onChange} />
        ) : (
          <>
            <Typography variant="body2" color="textSecondary">
              {translate(
                `resources.playlist.smart.${readOnly ? 'fromFile' : 'advanced'}`,
              )}
            </Typography>
            <pre>{JSON.stringify(rules, null, 2)}</pre>
          </>
        ))}
      {submitFailed && error && (
        <FormHelperText error>{translate(error)}</FormHelperText>
      )}
    </div>
  )
}

export default SmartPlaylistInput
