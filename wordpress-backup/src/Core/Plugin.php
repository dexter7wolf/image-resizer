<?php
/**
 * Main plugin container class.
 *
 * @package BatchImageResizer\Core
 */

namespace BatchImageResizer\Core;

use BatchImageResizer\Admin\Menu;
use BatchImageResizer\Api\Routes;

/**
 * Singleton class that manages plugin hooks and initialization.
 */
class Plugin
{
    /**
     * The single instance of the class.
     */
    private static $instance = null;

    /**
     * Private constructor to prevent direct instantiation.
     */
    private function __construct()
    {
    }

    /**
     * Returns the single instance of the class.
     *
     * @return Plugin
     */
    public static function getInstance(): Plugin
    {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    /**
     * Initializes the plugin hooks.
     */
    public function run(): void
    {
        $this->define_admin_hooks();
        $this->define_api_hooks();
    }

    /**
     * Register admin-related hooks.
     */
    private function define_admin_hooks(): void
    {
        $admin_menu = new Menu();
        add_action('admin_menu', [$admin_menu, 'register_menu_page']);
        add_action('admin_enqueue_scripts', [$admin_menu, 'enqueue_assets']);
    }

    /**
     * Register API-related hooks.
     */
    private function define_api_hooks(): void
    {
        $routes = new Routes();
        add_action('rest_api_init', [$routes, 'register_routes']);
    }
}
