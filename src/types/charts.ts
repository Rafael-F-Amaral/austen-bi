export interface RechartsTooltipPayloadItem<TPayload = Record<string, unknown>> {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
  payload?: TPayload;
}

export interface RechartsTooltipProps<TPayload = Record<string, unknown>> {
  active?: boolean;
  payload?: RechartsTooltipPayloadItem<TPayload>[];
  label?: string | number;
}

export interface RechartsDotProps<TPayload = Record<string, unknown>> {
  cx?: number;
  cy?: number;
  index?: number;
  value?: number | string;
  stroke?: string;
  payload?: TPayload;
}

export interface RechartsChartClickState {
  activePayload?: Array<{
    payload?: Record<string, unknown>;
  }>;
}
