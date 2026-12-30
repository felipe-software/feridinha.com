# store

Google Play banner (1024x500) and screenshots (1080x1920). Open `index.html` to see the source, or `index.html?lang=en` and `index.html?lang=en_BR` for English. The final images are in one folder per listing, in the order they go to the store:

| Folder   | Brand        | Where it goes on Google Play                                                              |
| -------- | ------------ | ----------------------------------------------------------------------------------------- |
| `en/`    | The Little F | Default listing, in English                                                               |
| `pt_BR/` | Feridinha    | Portuguese translation of the default listing, and the custom listing that targets Brazil |
| `en_BR/` | Feridinha    | English translation of the custom listing that targets Brazil                             |

```bash
bun store/render.ts   # renders every language
```

The export uses the installed Chrome. Set `BUN_CHROME_PATH` when it isn't found.

- `app.js` and `app.css` redraw the app from `src/components`, in the same dp sizes. Update them when the app changes.
- `texts.js` has the text of each language. Use the same words as `src/i18n`.
- `en/listing.md` and `en_BR/listing.md` are the English texts of each listing: name (30 characters at most), short description and full description.
- `data-ui` picks the app screen and the other `data-*` fill it.

## Photos

All CC0, checked at the source on 2026-12-27. `cutouts/` are the same photos without the background; `long-cat` is also stretched.

| Photo                | Source                                                                                                                                                                        |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| duckling, bean-goose | Hobbyfotowiki, Wikimedia Commons [84468180](https://commons.wikimedia.org/w/index.php?curid=84468180), [139264037](https://commons.wikimedia.org/w/index.php?curid=139264037) |
| goose                | Wilfredor, Wikimedia Commons [30395588](https://commons.wikimedia.org/w/index.php?curid=30395588)                                                                             |
| hen                  | Bobbydraco, Wikimedia Commons [146405768](https://commons.wikimedia.org/w/index.php?curid=146405768)                                                                          |
| white-goose          | Daderot, Wikimedia Commons [57721262](https://commons.wikimedia.org/w/index.php?curid=57721262)                                                                               |
| mandarins            | RonPorter, Wikimedia Commons [66961385](https://commons.wikimedia.org/w/index.php?curid=66961385)                                                                             |
| rubber-ducks         | Michelle Frechette, [WordPress Photos](https://wordpress.org/photos/photo/58661b1d13/)                                                                                        |
| bath                 | Nilo Velez, [WordPress Photos](https://wordpress.org/photos/photo/22565bde0d/)                                                                                                |
| crested              | kemblystefy, [WordPress Photos](https://wordpress.org/photos/photo/686b1feff7/)                                                                                               |
| mallard              | Tricia Gray, [StockSnap](https://stocksnap.io/photo/duck-nature-8LZSGI5RRI)                                                                                                   |
| pond                 | Bob Richards, [StockSnap](https://stocksnap.io/photo/duck-water-D6GNAFOJLO)                                                                                                   |
| swan                 | Rich Lock, [StockSnap](https://stocksnap.io/photo/white-duck-8HJLB63O58)                                                                                                      |
| brood                | Thomas Mühl, [StockSnap](https://stocksnap.io/photo/ducks-ducklings-9C15012B5B)                                                                                               |
| big-ears             | Yam B Chhetri, [WordPress Photos](https://wordpress.org/photos/photo/9096a84231/)                                                                                             |
| calico               | kemblystefy, [WordPress Photos](https://wordpress.org/photos/photo/1046af53d9/)                                                                                               |
| fluffy-kitten        | This Is My URL, [WordPress Photos](https://wordpress.org/photos/photo/6264935b36/)                                                                                            |
| grumpy-cat           | Diego Echeverria, [WordPress Photos](https://wordpress.org/photos/photo/5786ac6edc/)                                                                                          |
| kitten               | Nilo Velez, [WordPress Photos](https://wordpress.org/photos/photo/21761b9297/)                                                                                                |
| laughing-cat         | gvillalobos13, [WordPress Photos](https://wordpress.org/photos/photo/9676afdc2e/)                                                                                             |
| surprised-cat        | Emmanuel Salazar Arias, [WordPress Photos](https://wordpress.org/photos/photo/4646afe11d/)                                                                                    |
| tall-cat, long-cat   | Fabian Umaña Quesada, [WordPress Photos](https://wordpress.org/photos/photo/7596b13099/)                                                                                      |
| white-kitten         | NEERAJ K, [WordPress Photos](https://wordpress.org/photos/photo/7486a16dd7/)                                                                                                  |
| tuxedo               | Monica Vargas, [WordPress Photos](https://wordpress.org/photos/photo/8716aee28c/)                                                                                             |

The icons under the posts (heart, comment, repost, bookmark, views) are from [Lucide](https://lucide.dev), ISC licence.
