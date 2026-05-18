import { useState } from '@wordpress/element';
import {
    Button,
    Panel,
    PanelBody,
    PanelRow,
    SelectControl,
    RangeControl,
    __experimentalText as Text,
    Notice
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';

const BatchProcessor = () => {
    const [files, setFiles] = useState<File[]>([]);
    const [format, setFormat] = useState('jpg');
    const [quality, setQuality] = useState(85);
    const [status, setStatus] = useState<'idle' | 'processing' | 'completed' | 'error'>('idle');
    const [progress, setProgress] = useState(0);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            setFiles(Array.from(event.target.files));
        }
    };

    const startProcessing = async () => {
        setStatus('processing');
        setProgress(0);

        try {
            const response: any = await apiFetch({
                path: '/batch-image-resizer/v1/process',
                method: 'POST',
                data: {
                    images: files.map(f => f.name), // Simplification for demo
                    format,
                    quality
                }
            });

            if (response.success) {
                // Mock progress for now
                let p = 0;
                const interval = setInterval(() => {
                    p += 10;
                    setProgress(p);
                    if (p >= 100) {
                        clearInterval(interval);
                        setStatus('completed');
                    }
                }, 500);
            }
        } catch (error) {
            setStatus('error');
        }
    };

    return (
        <div className="bir-container">
            <header className="bir-header">
                <Text variant="headline" as="h1">
                    {__('Batch Image Resizer', 'batch-image-resizer')}
                </Text>
            </header>

            <Panel>
                <PanelBody title={__('Configuration', 'batch-image-resizer')}>
                    <PanelRow>
                        <SelectControl
                            label={__('Output Format', 'batch-image-resizer')}
                            value={format}
                            options={[
                                { label: 'JPG', value: 'jpg' },
                                { label: 'PNG', value: 'png' },
                                { label: 'WebP', value: 'webp' },
                            ]}
                            onChange={(val) => setFormat(val)}
                        />
                    </PanelRow>
                    <PanelRow>
                        <RangeControl
                            label={__('Quality', 'batch-image-resizer')}
                            value={quality}
                            onChange={(val) => setQuality(val as number)}
                            min={1}
                            max={100}
                        />
                    </PanelRow>
                </PanelBody>

                <PanelBody title={__('Upload Images', 'batch-image-resizer')}>
                    <div className="bir-upload-zone">
                        <input
                            type="file"
                            multiple
                            onChange={handleFileChange}
                            accept="image/*"
                        />
                        <Text variant="muted">
                            {files.length > 0
                                ? sprintf(__('%d files selected', 'batch-image-resizer'), files.length)
                                : __('Select images to process', 'batch-image-resizer')}
                        </Text>
                    </div>
                </PanelBody>

                {status === 'processing' && (
                    <PanelBody title={__('Processing...', 'batch-image-resizer')}>
                        <div className="bir-progress-bar">
                            <div className="bir-progress-fill" style={{ width: `${progress}%` }}></div>
                        </div>
                        <Text>{progress}%</Text>
                    </PanelBody>
                )}

                {status === 'completed' && (
                    <Notice status="success" isDismissible={false}>
                        {__('Batch processing completed successfully!', 'batch-image-resizer')}
                    </Notice>
                )}

                {status === 'error' && (
                    <Notice status="error" isDismissible={false}>
                        {__('An error occurred during processing.', 'batch-image-resizer')}
                    </Notice>
                )}

                <div className="bir-actions">
                    <Button
                        isPrimary
                        disabled={files.length === 0 || status === 'processing'}
                        onClick={startProcessing}
                    >
                        {status === 'processing'
                            ? __('Processing...', 'batch-image-resizer')
                            : __('Start Batch Processing', 'batch-image-resizer')}
                    </Button>
                </div>
            </Panel>
        </div>
    );
};

export default BatchProcessor;
