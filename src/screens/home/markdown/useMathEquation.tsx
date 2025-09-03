import React, { memo } from 'react'
import { View } from 'react-native'
import MathJax from 'react-native-mathjax-svg'

// Memoized MathJax component to prevent unnecessary re-renders
export const MemoizedMathJax = memo(
  ({ content, fontSize, color }: { content: string; fontSize: number; color: string }) => {
    return (
      <MathJax fontSize={fontSize} color={color}>
        {content}
      </MathJax>
    )
  }
)

MemoizedMathJax.displayName = 'MemoizedMathJax'

export const blockReg = /\\\[\s*([\s\S]+?)\s*\\\]|\$\$\s*([\s\S]+?)\s*\$\$/
export const inlineReg = /\$+([^\$\n]+?)\$+|\\\((.+?)\\\)/

const blockRegGlobal = new RegExp(blockReg.source, 'g')
const inlineRegGlobal = new RegExp(inlineReg.source, 'g')

export const splitTextByRegexAndGroup = (text: string, regex: RegExp) => {
  let match: RegExpExecArray | null
  let parts: { type: 'text' | 'match'; content: string }[] = []
  let lastIndex = 0
  // 重置 lastIndex
  regex.lastIndex = 0

  while ((match = regex.exec(text))) {
    parts.push({
      type: 'text',
      content: text.slice(lastIndex, match.index)
    })
    lastIndex = match.index
    parts.push({
      type: 'match',
      content: match[0]
    })
    lastIndex = match.index + match[0].length
  }

  parts.push({
    type: 'text',
    content: text.slice(lastIndex, text.length)
  })
  parts = parts.filter(item => item.content.length !== 0)
  return parts
}

/**
 * Hook for math equation functionality
 * @param equationColor - Color for the math equations
 */
export const useMathEquation = (equationColor: string) => {
  /**
   * Check if text contains math equation pattern
   * @param text - Text to check
   * @returns Matched equation content or null
   */
  const extractMathEquation = (text: string) => {
    return splitTextByRegexAndGroup(text, inlineRegGlobal)
  }

  const extraAllMathEquations = (text: string) => {
    const blocks = extractBlockMathEquation(text)
    return blocks.flatMap(block => {
      if (block.type === 'match') return [block]
      return extractMathEquation(block.content)
    })
  }

  /**
   * Check if text contains block math equation pattern
   * @param text - Text to check
   * @returns Matched block equation content or null
   */
  const extractBlockMathEquation = (text: string) => {
    return splitTextByRegexAndGroup(text, blockRegGlobal)
  }

  /**
   * Render inline math equation
   * @param content - Math equation content
   * @param key - React key for the component
   */
  const renderInlineMath = (content: string, key?: string | number) => {
    return (
      <View key={key} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
        <MemoizedMathJax content={content} fontSize={16} color={equationColor} />
      </View>
    )
  }

  /**
   * Render block math equation (centered, larger)
   * @param content - Math equation content
   * @param key - React key for the component
   */
  const renderBlockMath = (content: string, key?: string | number) => {
    return (
      <View
        key={key}
        style={{
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 10
        }}>
        <MemoizedMathJax content={content} fontSize={18} color={equationColor} />
      </View>
    )
  }

  return {
    extractMathEquation,
    extraAllMathEquations,
    renderInlineMath,
    renderBlockMath
  }
}
