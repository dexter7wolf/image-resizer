<?php
/**
 * Core image processing service.
 *
 * @package BatchImageResizer\Services
 */

namespace BatchImageResizer\Services;

use BatchImageResizer\Exceptions\ProcessingException;

/**
 * Handles resizing, cropping, and format conversion using GD or ImageMagick.
 */
class ImageProcessor
{
    /**
     * Image library to use (gd or imagick).
     */
    private $library;

    /**
     * Constructor. Detects available libraries.
     */
    public function __construct()
    {
        if (extension_loaded('imagick')) {
            $this->library = 'imagick';
        } elseif (extension_loaded('gd')) {
            $this->library = 'gd';
        } else {
            throw new \Exception('No image processing library (Imagick or GD) found.');
        }
    }

    /**
     * Process a single image based on configuration.
     *
     * @param string $source_path Path to the source image.
     * @param array  $config Processing configuration.
     * @return string Path to the processed image.
     */
    public function process(string $source_path, array $config): string
    {
        // Mock implementation for structural purposes.
        // Real implementation would involve calling GD/Imagick methods.
        return $source_path;
    }
}
