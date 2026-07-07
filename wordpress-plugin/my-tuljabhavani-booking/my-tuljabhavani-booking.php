<?php
/**
 * Plugin Name: myTuljabhavani Booking Bridge
 * Description: Embded the myTuljabhavani Puja Booking system into your WordPress site via a shortcode.
 * Version: 1.0.0
 * Author: myTuljabhavani
 * Text Domain: my-tuljabhavani-booking
 */

if (!defined('ABSPATH')) {
    exit;
}

// 1. Register Settings
function mtb_register_settings() {
    register_setting('mtb_settings_group', 'mtb_app_url');
}
add_action('admin_init', 'mtb_register_settings');

// 2. Add Admin Menu
function mtb_add_admin_menu() {
    add_options_page(
        'myTuljabhavani Settings',
        'myTuljabhavani',
        'manage_options',
        'my-tuljabhavani-settings',
        'mtb_settings_page_html'
    );
}
add_action('admin_menu', 'mtb_add_admin_menu');

// 3. Admin Settings Page HTML
function mtb_settings_page_html() {
    ?>
    <div class="wrap">
        <h1>myTuljabhavani Settings</h1>
        <form method="post" action="options.php">
            <?php
            settings_fields('mtb_settings_group');
            do_settings_sections('mtb_settings_group');
            ?>
            <table class="form-table">
                <tr valign="top">
                    <th scope="row">App URL</th>
                    <td>
                        <input type="url" name="mtb_app_url" value="<?php echo esc_url(get_option('mtb_app_url')); ?>" class="regular-text" placeholder="https://mytuljabhavani.com" required />
                        <p class="description">Enter the full URL where your booking app is hosted (e.g., https://mytuljabhavani.com).</p>
                    </td>
                </tr>
            </table>
            <?php submit_button(); ?>
        </form>
        <hr>
        <h3>How to use:</h3>
        <p>Paste this shortcode into any Page or Post: <code>[my-puja-booking]</code></p>
    </div>
    <?php
}

// 4. Register Shortcode
function mtb_booking_shortcode($atts) {
    $url = get_option('mtb_app_url');
    if (!$url) {
        return '<p style="color:red;">Error: myTuljabhavani App URL not configured in settings.</p>';
    }

    // Default attributes
    $a = shortcode_atts(array(
        'height' => '800px',
    ), $atts);

    ob_start();
    ?>
    <div class="mtb-booking-container" style="width: 100%; max-width: 1200px; margin: 0 auto; overflow: hidden; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); border: 1px solid #eee;">
        <iframe 
            src="<?php echo esc_url($url); ?>" 
            width="100%" 
            height="<?php echo esc_attr($a['height']); ?>" 
            style="border:none;" 
            allow="payment; geolocation; camera"
            loading="lazy">
        </iframe>
    </div>
    <style>
        .mtb-booking-container iframe {
            display: block;
        }
        @media (max-width: 600px) {
            .mtb-booking-container {
                border-radius: 0;
                border: none;
                box-shadow: none;
            }
        }
    </style>
    <?php
    return ob_get_clean();
}
add_shortcode('my-puja-booking', 'mtb_booking_shortcode');
