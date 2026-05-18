<?php
/**
 * Plugin Name:       Batch Image Resizer
 * Plugin URI:        https://example.com/batch-image-resizer
 * Description:       Batch resize and smart crop images with professional OOP architecture.
 * Version:           1.0.0
 * Author:            Andrea Armeni
 * Author URI:        https://example.com
 * License:           GPL-2.0+
 * License URI:       http://www.gnu.org/licenses/gpl-2.0.txt
 * Text Domain:       batch-image-resizer
 * Domain Path:       /languages
 *
 * @package           BatchImageResizer
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
	die;
}

/**
 * Currently plugin version.
 */
define( 'BIR_VERSION', '1.0.0' );

/**
 * Path to plugin directory.
 */
define( 'BIR_PATH', plugin_dir_path( __FILE__ ) );

/**
 * URL to plugin directory.
 */
define( 'BIR_URL', plugin_dir_url( __FILE__ ) );

// Composer autoload.
if ( file_exists( BIR_PATH . 'vendor/autoload.php' ) ) {
	require_once BIR_PATH . 'vendor/autoload.php';
}

/**
 * Primary class used to start the plugin.
 */
use BatchImageResizer\Core\Plugin;

/**
 * Begins execution of the plugin.
 */
function run_batch_image_resizer() {
	$plugin = Plugin::getInstance();
	$plugin->run();
}

add_action( 'plugins_loaded', 'run_batch_image_resizer' );

/**
 * The code that runs during plugin activation.
 */
register_activation_hook( __FILE__, function() {
	require_once BIR_PATH . 'src/Core/Activator.php';
	BatchImageResizer\Core\Activator::activate();
} );

/**
 * The code that runs during plugin deactivation.
 */
register_deactivation_hook( __FILE__, function() {
	require_once BIR_PATH . 'src/Core/Deactivator.php';
	BatchImageResizer\Core\Deactivator::deactivate();
} );
