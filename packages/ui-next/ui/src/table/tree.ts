import type { AsTableDefines } from './types/table';

/**
 * 分配树节点的连接线
 * 类名（cut-full / cut-top / cut-bottom）
 *
 * 坐标全部使用像素数值，避免依赖未定义的 CSS 变量：
 * - indent：每一级的缩进
 * - nodeWidth：树节点图标占位宽度
 */
export function getTreeNodeLines(
  isExpandable: boolean,
  depth: number,
  linesMask: number,
  isFirstRow: boolean,
  isLastRow: boolean,
  showRootLine: boolean | undefined,
  indent: number,
  nodeWidth: number,
) {
  const lines: AsTableDefines.RowCacheTreeLineData[] = [];

  for (let col = 1; col <= depth; col++) {
    const leftVal = `${nodeWidth + indent * (col - 1)}px`;
    const through = (linesMask & (1 << (col - 1))) !== 0;

    if (col === 1 && !showRootLine) {
      continue;
    }

    if (col < depth) {
      // 普通列（贯穿线）
      if (through) {
        let top = '0';
        let height = '100%';
        if (isFirstRow) {
          top = '50%';
          height = '50%';
        } else if (isLastRow) {
          top = '0';
          height = '50%';
        }

        lines.push({
          type: 'v',
          style: {
            left: leftVal,
            top,
            height,
          },
        });
      }
    } else {
      // 肘部列
      let vTop = '0';
      let vHeight = through ? '100%' : '50%';

      if (isFirstRow && isLastRow) {
        vTop = '50%';
        vHeight = '0px';
      } else if (isFirstRow) {
        vTop = '50%';
        vHeight = '50%';
      } else if (isLastRow) {
        vTop = '0';
        vHeight = '50%';
      }

      if (isExpandable && vHeight !== '0px') {
        // 元素切割：根据头和尾的情况分配不同的类名
        let cutType = 'v cut';
        if (vTop === '0' && vHeight === '50%') {
          cutType = 'v cut-top';
        } else if (vTop === '50%' && vHeight === '50%') {
          cutType = 'v cut-bottom';
        } else if (vHeight === '100%') {
          cutType = 'v cut-full';
        }

        lines.push({
          type: cutType,
          style: {
            left: leftVal,
            top: vTop,
            height: vHeight,
          },
        });
      } else {
        // 正常竖线
        if (vHeight !== '0px') {
          lines.push({
            type: 'v',
            style: {
              left: leftVal,
              top: vTop,
              height: vHeight,
            },
          });
        }
      }

      // 横线处理：如果可展开，横线从图标右侧开始画；否则正常画
      if (isExpandable) {
        lines.push({
          type: 'h',
          style: {
            left: `calc(${leftVal} + ${nodeWidth / 2}px + 1px)`,
            top: '50%',
            width: `calc(${indent}px - ${nodeWidth}px - 0.2em)`,
          },
        });
      } else {
        lines.push({
          type: 'h',
          style: {
            left: leftVal,
            top: '50%',
            width: `calc(${indent}px - ${nodeWidth / 2}px - 0.1em)`,
          },
        });
      }
    }
  }
  return lines;
}
