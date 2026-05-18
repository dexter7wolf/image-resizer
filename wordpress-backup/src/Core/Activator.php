<?php
/**
 * Fired during plugin activation.
 *
 * @package BatchImageResizer\Core
 */

namespace BatchImageResizer\Core;

/**
 * This class defines all code necessary to run during the plugin's activation.
 */
class Activator
{
    /**
     * Main activation method.
     */
    public static function activate(): void
    {
        self::create_temp_directory();
    }

    /**
     * Create temporary directory for image processing.
     */
    private static function create_temp_directory(): void
    {
        $upload_dir = wp_upload_dir();
        $temp_dir = $upload_dir['basedir'] . '/bir-temp';

        if (!file_exists($temp_dir)) {
            wp_mkdir_p($temp_dir);
        }

        // Add .htaccess to prevent direct access to temp images.
        $htaccess = $temp_dir . '/.htaccess';
        if (!file_exists($htaccess)) {
            file_put_contents($htaccess, 'Deny from all');
        }
    }
}
