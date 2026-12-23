import { Fragment } from 'react'
import { nameParts } from './patternText'

/**
 * The name of a Grammar Pattern. Each of its Japanese names stays on one line where there is room (inline-flex, so that a
 * name on two lines still sits on the line of its first one); the English label is small.
 */
export function PatternName({ pattern, labelClassName }: { pattern: string; labelClassName: string }) {
  const { names, label } = nameParts(pattern)
  return (
    <>
      {names.map((name, i) => (
        <Fragment key={name}>
          {i > 0 && ' / '}
          <span lang="ja" className="inline-flex max-w-full leading-[inherit]">
            {name}
          </span>
        </Fragment>
      ))}
      {label && (
        <>
          {' '}
          <small lang="en" className={labelClassName}>
            {label}
          </small>
        </>
      )}
    </>
  )
}
