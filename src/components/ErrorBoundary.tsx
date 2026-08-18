import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
    children: ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
    message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    state: ErrorBoundaryState = {
        hasError: false,
        message: '',
    };

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return {
            hasError: true,
            message: error?.message || 'Error inesperado',
        };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('Error en la aplicación:', error, info);
    }

    handleReload = () => {
        this.setState({ hasError: false, message: '' });
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                    <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center space-y-4">
                        <h1 className="text-xl font-bold text-slate-800">No se pudo cargar ImpreKiosk</h1>
                        <p className="text-sm text-slate-600">{this.state.message}</p>
                        <button
                            type="button"
                            onClick={this.handleReload}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2.5 rounded-lg"
                        >
                            Recargar
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
