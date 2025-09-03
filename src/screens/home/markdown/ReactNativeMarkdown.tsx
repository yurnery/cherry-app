import { isEmpty } from 'lodash'
import { FC, memo, useMemo } from 'react'
import React from 'react'
import { useTranslation } from 'react-i18next'
import Markdown from 'react-native-marked'
import { View } from 'tamagui'

import { useTheme } from '@/hooks/useTheme'
import { MainTextMessageBlock, ThinkingMessageBlock, TranslationMessageBlock } from '@/types/message'
import { escapeBrackets, removeSvgEmptyLines } from '@/utils/formats'

import { markdownColors } from './MarkdownStyles'
import { useMarkedRenderer } from './useMarkedRenderer'

interface Props {
  block: MainTextMessageBlock | TranslationMessageBlock | ThinkingMessageBlock
}
const mdtext = String.raw`如 $y=\frac{1}{4}$ 有没有 $a$ 什么办法可以先计算出各个内容的位置, 然后我在通过 flex 来设置各个 view 的布局, 类似与 canvas $\cfrac{1}{a + \cfrac{7}{b + \cfrac{2}{9}}} = c$  在 React Native 里，不能像 canvas 那样“先计算所有内容的位置，再用 flex 布局”——因为 RN 的布局是声明式的，只有渲染后才能拿到每个 View/Text 的实际位置（通过 onLayout），没有原生 API 能预先测量所有内容的位置。`
// const md2 =
//   '一元二次方程 \\( ax^2 + bx + c = 0 \\)（其中 \\( a \\neq 0 \\)）的求根公式可通过**配方法**推导得出。以下是详细步骤和解释：\n\n---\n\n### **1. 配方推导求根公式**\n\n**Step 1: 移项并归一化**\n将常数项移到等号右侧，并将方程两边除以 \\( a \\)（确保二次项系'

const ReactNativeMarkdown: FC<Props> = ({ block: block1 }) => {
  const block = useMemo(() => {
    // TODO: weiwen - TEST INPUT
    if (block1.content === '测试输入') {
      return {
        ...block1
      }
    } else {
      return {
        ...block1,
        content: mdtext
      }
    }
  }, [block1])
  const { t } = useTranslation()
  const { isDark } = useTheme()

  const getMessageContent = (block: MainTextMessageBlock | TranslationMessageBlock | ThinkingMessageBlock) => {
    const empty = isEmpty(block.content)
    const paused = block.status === 'paused'
    const content = empty && paused ? t('message.chat.completion.paused') : block.content
    return removeSvgEmptyLines(escapeBrackets(content))
  }

  const messageContent = getMessageContent(block)
  const colors = isDark ? markdownColors.dark : markdownColors.light
  const { renderer, tokenizer } = useMarkedRenderer(isDark)
  return (
    <View>
      <Markdown
        theme={{
          colors: {
            code: colors.background,
            link: colors.link,
            text: colors.text,
            border: colors.border
          }
        }}
        value={messageContent}
        renderer={renderer}
        tokenizer={tokenizer}
        flatListProps={{
          initialNumToRender: 8,
          showsVerticalScrollIndicator: false,
          style: {
            backgroundColor: 'transparent'
          },
          scrollEnabled: false,
          nestedScrollEnabled: false
        }}
      />
    </View>
  )
}

export default memo(ReactNativeMarkdown)
