import { render } from '@wordpress/element';
import BatchProcessor from './components/BatchProcessor';
import './index.css';

const container = document.getElementById('bir-admin-app');

if (container) {
    render(<BatchProcessor />, container);
}
