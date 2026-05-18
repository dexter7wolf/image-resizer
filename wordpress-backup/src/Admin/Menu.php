<?php
/**
 * Admin menu registration and asset management.
 *
 * @package BatchImageResizer\Admin
 */

namespace BatchImageResizer\Admin;

/**
 * Handles the creation of the admin menu and enqueuing of scripts/styles.
 */
class Menu
{
    /**
     * Register the menu page in the WordPress admin dashboard.
     */
    public function register_menu_page(): void
    {
        add_menu_page(
            __('Batch Resizer', 'batch-image-resizer'),
            __('Batch Resizer', 'batch-image-resizer'),
            'manage_options',
            'batch-image-resizer',
            [$this, 'render_admin_page'],
            'dashicons-images-alt2',
            25
        );
    }

    /**
     * Render the admin page template.
     */
    public function render_admin_page(): void
    {
        echo '<div id="bir-admin-app"></div>';
    }

    /**
     * Enqueue frontend assets for the admin page.
     *
     * @param string $hook The current admin page hook.
     */
    public function enqueue_assets(string $hook): void
    {
        if ('toplevel_page_batch-image-resizer' !== $hook) {
            return;
        }

        $asset_file = BIR_PATH . 'assets/build/index.asset.php';

        if (file_exists($asset_file)) {
            $assets = include $asset_file;
            wp_enqueue_script(
                'bir-admin-app',
                BIR_URL . 'assets/build/index.js',
                $assets['dependencies'],
                $assets['version'],
                true
            );
            wp_set_script_translations('bir-admin-app', 'batch-image-resizer');
        }

        wp_enqueue_style(
            'bir-admin-styles',
            BIR_URL . 'assets/build/index.css',
            [],
            BIR_VERSION
        );
    }
}
