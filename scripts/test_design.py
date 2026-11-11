import unittest
from check_design import Styles, style_errors, utility_errors


class DesignRules(unittest.TestCase):
    def test_semantic_colors_and_allowed_gradient(self):
        self.assertEqual(style_errors('.x{color:var(--ink);border:0;background:linear-gradient(120deg,var(--theme-accent),var(--color-white))}'), [])

    def test_literal_colors_and_names_fail(self):
        for css in ('color:#ff0000', 'background:rgb(0 0 0 / .1)', 'color:red', 'color:oklch(50% .1 20)'):
            with self.subTest(css=css):
                self.assertTrue(style_errors(css))

    def test_borders_and_simulated_rings_fail(self):
        for css in ('border:1px solid var(--ink)', 'border-bottom-width:1px', 'outline:2px solid var(--focus)', 'box-shadow:inset 0 0 0 1px var(--ink)', 'box-shadow:0 0 0 2px var(--ink)'):
            with self.subTest(css=css):
                self.assertTrue(style_errors(css))

    def test_radii_and_border_resets_are_allowed(self):
        self.assertEqual(style_errors('border-radius:20px;border-collapse:collapse;border:0;outline:none;box-shadow:none'), [])

    def test_grey_and_transparent_gradients_fail(self):
        for end in ('--canvas', '--surface-soft', '--color-grey-900'):
            self.assertTrue(style_errors(f'background:linear-gradient(var(--theme-accent),var({end}))'))
        self.assertTrue(style_errors('background:linear-gradient(var(--theme-accent),var(--color-white),transparent)'))
        self.assertTrue(style_errors('background:linear-gradient(var(--theme-accent),red,var(--color-white))'))

    def test_inline_html_styles_are_checked(self):
        parser = Styles()
        parser.feed('<div style="border:1px solid red"><style>.x{color:#123456}</style></div>')
        self.assertGreaterEqual(len(parser.errors), 2)

    def test_svg_color_attributes_are_checked(self):
        parser = Styles()
        parser.feed('<svg fill="currentColor"><path stroke="red" /></svg>')
        self.assertTrue(parser.errors)

    def test_react_utilities_are_checked(self):
        self.assertTrue(utility_errors('<Card className="border bg-red-500 focus:ring-2" />'))
        self.assertEqual(utility_errors('<Card className="border-0 shadow-none text-muted-foreground" />'), [])
