// The figure's picture, garment masks and fold shading (built by scripts/make_figure_assets.py).
import base from '../../assets/figure/base.webp'
import bootKicking from '../../assets/figure/mask-boot-kicking.png'
import bootStanding from '../../assets/figure/mask-boot-standing.png'
import shirt from '../../assets/figure/mask-shirt.png'
import shorts from '../../assets/figure/mask-shorts.png'
import sleeves from '../../assets/figure/mask-sleeves.png'
import sockKicking from '../../assets/figure/mask-sock-kicking.png'
import sockStanding from '../../assets/figure/mask-sock-standing.png'
import shade from '../../assets/figure/shade.png'

export const FIGURE_IMAGES = { base, shade }
export const GARMENT_MASKS = { shirt, sleeves, shorts, sockStanding, bootStanding, sockKicking, bootKicking }
