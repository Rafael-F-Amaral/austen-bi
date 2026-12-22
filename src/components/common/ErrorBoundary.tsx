import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { logger } from '../../lib/logger';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  title?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Erro inesperado de renderização.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    logger.error('[ErrorBoundary] Falha capturada na árvore de componentes:', error, errorInfo);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: null });
    this.props.onReset?.();
  };

  public render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-[320px] w-full flex items-center justify-center p-6 bg-[#F7F5F0]">
          <div className="max-w-md w-full bg-[#F7F5F0] border border-[#6366F1]/40 rounded-xl p-6 shadow-sm text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#6366F1]/15 border border-[#6366F1]/40 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6 text-[#818CF8]" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#182026]">
                {this.props.title || 'Falha no Módulo Analítico'}
              </h2>
              <p className="text-xs font-sans text-[#64748B]">
                {this.state.errorMessage || 'Ocorreu um erro inesperado ao exibir este painel.'}
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#6366F1] hover:bg-[#4F46E5] text-[#182026] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Recarregar Painel</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
