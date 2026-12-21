import Link from 'next/link'
import { slug } from 'github-slugger'
import { isPrivate } from '../lib/profile'

interface Props {
  text: string
}

const Tag = ({ text }: Props) => {
  const label = text.split(' ').join('-')
  // Tag pages exist only in the private build.
  if (!isPrivate) {
    return (
      <span className="mr-3 text-sm font-medium text-gray-500 uppercase dark:text-gray-400">
        {label}
      </span>
    )
  }
  return (
    <Link
      href={`/tags/${slug(text)}`}
      className="text-primary-500 hover:text-primary-600 dark:hover:text-primary-400 mr-3 text-sm font-medium uppercase"
    >
      {label}
    </Link>
  )
}

export default Tag
