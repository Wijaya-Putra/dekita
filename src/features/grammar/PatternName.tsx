import { Fragment } from 'react'
import { nameParts } from './patternText'

/** The name of a Grammar Pattern, with its English label small. With inline-flex, a name on two lines still sits on the line of its first one. */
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
