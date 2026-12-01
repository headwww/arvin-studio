export const config = {
  table: {
    fit: true,
    showHeader: true,
    animat: true,
    delayHover: 250,
    autoResize: true,
    // minHeight: null,
    // keepSource: false,
    // showOverflow: null,
    // showHeaderOverflow: null,
    // showFooterOverflow: null,
    // resizeInterval: 500,
    // size: null,
    // zIndex: null,
    // stripe: false,
    // border: false,
    // round: false,
    // emptyText: '暂无数据',
    // emptyRender: {
    //   name: ''
    // },
    // rowConfig: {
    //   keyField: '_AS_ROW_KEY' // 行数据的唯一主键字段名
    // },
    resizeConfig: {
      // refreshDelay: 20
    },
    resizableConfig: {
      dragMode: 'auto',
      showDragTip: true,
      isSyncAutoHeight: true,
      isSyncAutoWidth: true,
      minHeight: 18,
    },
    currentRowConfig: {
      strict: true,
    },
    currentColumnConfig: {
      strict: true,
    },
    radioConfig: {
      // trigger: 'default'
      strict: true,
    },
    rowDragConfig: {
      showIcon: true,
      animation: true,
      showGuidesStatus: true,
      showDragTip: true,
    },
    columnDragConfig: {
      showIcon: true,
      animation: true,
      showGuidesStatus: true,
      showDragTip: true,
    },
    checkboxConfig: {
      // trigger: 'default',
      strict: true,
    },
    tooltipConfig: {
      mode: 'tooltip',
      enterable: true,
      defaultPlacement: 'top',
    },
    headerTooltipConfig: {
      mode: 'tooltip',
      enterable: true,
    },
    footerTooltipConfig: {
      mode: 'tooltip',
      enterable: true,
    },
    validConfig: {
      showErrorMessage: true,
      autoClear: true,
      autoPos: true,
      message: 'inline',
      msgMode: 'single',
      theme: 'beautify',
    },
    columnConfig: {
      autoOptions: {
        isCalcHeader: true,
        isCalcBody: true,
        isCalcFooter: true,
      },
      maxFixedSize: 4,
    },
    cellConfig: {
      padding: true,
    },
    headerCellConfig: {
      height: 'unset',
    },
    footerCellConfig: {
      height: 'unset',
    },
    menuConfig: {
      // visibleMethod () {},
      // transfer: false,
      destroyOnClose: true,
    },
    customConfig: {
      // enabled: false,
      storeDriver: 'localStorage',
      allowVisible: true,
      allowResizable: true,
      allowFixed: true,
      allowSort: true,
      allowAlign: true,
      showSortDragButton: true,
      showFooter: true,
      placement: 'top-right',
      //  storage: false,
      storeOptions: {
        visible: true,
        resizable: true,
        sort: true,
        fixed: true,
        align: true,
        headerAlign: true,
        footerAlign: true,
        aggFunc: true,
      },
      // autoAggGroupValues: false,
      //  checkMethod () {},
      modalOptions: {
        showMaximize: true,
        mask: true,
        lockView: true,
        resize: true,
        escClosable: true,
      },
      drawerOptions: {
        mask: true,
        lockView: true,
        escClosable: true,
        resize: true,
      },
    },
    sortConfig: {
      // remote: false,
      // trigger: 'default',
      // orders: ['asc', 'desc', null],
      // sortMethod: null,
      showIcon: true,
      allowClear: true,
      allowBtn: true,
      iconLayout: 'vertical',
    },
    filterConfig: {
      // remote: false,
      // filterMethod: null,
      // isEvery: false,
      // transfer: false,
      destroyOnClose: true,
      multiple: true,
      showIcon: true,
      maxHeight: 320,
    },
    floatingFilterConfig: {
      // enabled: false
    },
    aggregateConfig: {
      padding: true,
      placement: 'left',
      rowField: 'id',
      parentField: '_AS_ROW_PARENT_KEY',
      childrenField: '_AS_ROW_CHILDREN',
      mapChildrenField: '_AS_ROW_CHILD_LIST',
      showIcon: true,
      maxGroupSize: 4,
      showAggFuncTitle: true,
    },
    treeConfig: {
      padding: true,
      rowField: 'id',
      parentField: 'parentId',
      childrenField: 'children',
      hasChildField: 'hasChild',
      mapChildrenField: '_AS_ROW_CHILD',
      // indent: 20,
      showIcon: true,
      // lineType: 'dashed',
      showRootLine: true,
    },
    expandConfig: {
      // trigger: 'default',
      showIcon: true,
      mode: 'fixed',
    },
    editConfig: {
      // mode: 'cell',
      // cache: true,
      showIcon: true,
      showAsterisk: true,
      autoFocus: true,
      isReuseKeep: true,
    },
    importConfig: {
      _typeMaps: {
        csv: 1,
        html: 1,
        xml: 1,
        txt: 1,
      },
    },
    exportConfig: {
      _typeMaps: {
        csv: 1,
        html: 1,
        xml: 1,
        txt: 1,
      },
    },
    printConfig: {},
    mouseConfig: {
      extension: true,
    },
    keyboardConfig: {
      isAll: true,
      isEsc: true,
    },
    areaConfig: {
      autoClear: true,
      overlapMode: 'stack',
      selectCellByHeader: true,
      selectCellByBody: true,
      extendDirection: {
        top: true,
        left: true,
        bottom: true,
        right: true,
      },
    },
    clipConfig: {
      isCopy: true,
      isCut: true,
      isPaste: true,
    },
    fnrConfig: {
      isFind: true,
      isReplace: true,
    },
    virtualXConfig: {
      // enabled: false,
      gt: 24,
      preSize: 1,
      oSize: 0,
    },
    virtualYConfig: {
      // enabled: false,
      // mode: 'wheel',
      gt: 100,
      preSize: 1,
      oSize: 0,
    },
    scrollbarConfig: {
      // xConfig: {
      //   // position: 'bottom',
      //   // visible: true
      // },
      // yConfig: {
      //   // position: 'right',
      //   // visible: true
      // }
    },
    undoRedoHistoryConfig: {
      stackSize: 50,
    },
  },
};
