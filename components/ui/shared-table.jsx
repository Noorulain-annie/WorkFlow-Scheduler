import React from 'react';
import { Table } from 'antd';
import './shared-table.css';

const DEFAULT_TABLE_PROPS = {
  bordered: true,
  pagination: { pageSize: 10 },
};

const SharedTable = (props) => {
  // Merge default props with user props (user props take precedence)
  const mergedProps = { ...DEFAULT_TABLE_PROPS, ...props };
  
  if (props.pagination !== undefined) {
    if (props.pagination === false) {
      mergedProps.pagination = false;
    } else {
      mergedProps.pagination = { ...DEFAULT_TABLE_PROPS.pagination, ...props.pagination };
    }
  }
  
  // Ensure ellipsis is set for all columns unless explicitly disabled
  if (mergedProps.columns) {
    mergedProps.columns = mergedProps.columns.map(col =>
      col.ellipsis === undefined ? { ...col, ellipsis: true } : col
    );
  }
  
  // Handle scroll property intelligently:
  // - If user passes scroll prop explicitly, use it as-is
  // - Otherwise, don't add any scroll (let table expand naturally)
  if (!props.scroll) {
    delete mergedProps.scroll;
  }
  
  return <Table {...mergedProps} className={`shared-table ${props.className || ''}`} />;
};

export default SharedTable;
