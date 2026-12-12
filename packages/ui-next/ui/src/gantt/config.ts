const ymdFormat = 'yyyy-MM-dd';
const ymdhmsFormat = 'yyyy-MM-dd HH:mm:ss';

export const config = {
  gantt: {
    pagerConfig: {
      enabled: true,
    },
    taskBarTooltipConfig: {
      enterable: true,
    },
    taskLinkConfig: {
      enabled: true,
      isHover: true,
      showArrow: true,
    },
    taskViewScaleConfig: {
      year: {
        valueFormat: ymdFormat,
      },
      quarter: {
        valueFormat: ymdFormat,
      },
      month: {
        valueFormat: ymdFormat,
      },
      week: {
        startDay: 1,
        valueFormat: ymdFormat,
      },
      day: {
        valueFormat: ymdFormat,
      },
      date: {
        valueFormat: ymdFormat,
      },
      hour: {
        valueFormat: ymdhmsFormat,
      },
      minute: {
        valueFormat: ymdhmsFormat,
      },
      second: {
        valueFormat: ymdhmsFormat,
      },
    },
    taskViewConfig: {
      showNowLine: true,
      gridding: {
        leftSpacing: 1,
        rightSpacing: 1,
      },
    },
    taskSplitConfig: {
      enabled: true,
      resize: true,
      autoHideCollapseButton: true,
      showCollapseTableButton: true,
      showCollapseTaskButton: true,
    },
    taskBarSubviewConfig: {
      // showOverview: false
    },
    taskBarMoveConfig: {
      isLimitByLink: true,
    },
    taskBarResizeConfig: {
      minWidthSize: 0.5,
      isLimitByLink: true,
    },
    taskBarMoveTooltipConfig: {
      enterable: true,
      enterDelay: 0,
    },
    taskBarResizeTooltipConfig: {
      enterable: true,
      enterDelay: 0,
    },
  },
};
