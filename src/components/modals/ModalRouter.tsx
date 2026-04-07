'use client'
// src/components/modals/ModalRouter.tsx

import type { CardItem } from '@/types'
import ModalBackdrop from './ModalBackdrop'
import BlogModal from './BlogModal'
import PortraitModal from './PortraitModal'
import VideoModal from './VideoModal'
import GalleryModal from './GalleryModal'
import StoryModal from './StoryModal'
import DocModal from './DocModal'
import PinterestVideoModal from './PinterestVideoModal'

interface Props { item: CardItem; onClose: () => void; isDark: boolean }

export default function ModalRouter({ item, onClose, isDark }: Props) {
  const storyMode = item.type === 'story'
  const narrow    = item.type === 'portrait' || storyMode
  const maxWidth  = storyMode ? 400 : narrow ? 520 : 700

  return (
    <ModalBackdrop onClose={onClose} maxWidth={maxWidth} isDark={isDark}>
      {item.type === 'blog'            && <BlogModal item={item} />}
      {item.type === 'portrait'        && <PortraitModal item={item} />}
      {item.type === 'video'           && <VideoModal item={item} />}
      {item.type === 'gallery'         && <GalleryModal item={item} />}
      {item.type === 'story'           && <StoryModal item={item} onClose={onClose} />}
      {item.type === 'doc'             && <DocModal item={item} />}
      {item.type === 'pinterest_video' && <PinterestVideoModal item={item} />}
    </ModalBackdrop>
  )
}
