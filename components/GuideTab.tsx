import { SATERA_CORE_CHART, SATERA_VOWEL_CHART } from '../lib/satera-jontal';
import { SateraJontal } from './SateraJontal';

type GuideTabProps = {
  active: boolean;
};

export function GuideTab({ active }: GuideTabProps) {
  return (
    <section id="pane-panduan" role="tabpanel" className="tab-pane pane-pad" hidden={!active}>
      <div className="wrap">
        <div className="pane-head">
          <h2>Tata Fonologi &amp; Dialek</h2>
          <p>
            Cara membaca ejaan kamus ini: tanda aksen dan tanda petik bukan hiasan —
            keduanya membedakan arti. Contoh di bawah diambil dari entri kamus ini
            sendiri.
          </p>
        </div>

        <div className="guide-sec" style={{ marginTop: 26 }}>
          <h3>Cara memakai kamus</h3>
          <div className="steps">
            <div className="step">
              <b>Cari dari dua arah</b>
              <span>
                Ketik kata Samawa untuk melihat artinya, atau ketik kata Indonesia untuk
                menemukan padanan Samawanya. Tombol arah di bawah kotak pencarian membatasi
                salah satu arah.
              </span>
            </div>
            <div className="step">
              <b>Tanda -- pada contoh</b>
              <span>
                Di dalam contoh kalimat, tanda <strong>--</strong> menandai posisi kata
                yang sedang dibahas, persis seperti di kamus cetaknya.
              </span>
            </div>
            <div className="step">
              <b>Klik kata turunan</b>
              <span>
                Panel detail menampilkan kata turunan (sublema). Yang cocok dengan lema
                lain bisa diklik untuk melompat ke entri tersebut.
              </span>
            </div>
          </div>
        </div>

        <div className="guide-sec">
          <h3>Vokal yang membedakan arti</h3>
          <p>
            Bahasa Samawa membedakan vokal yang dalam bahasa Indonesia terdengar mirip.
            Salah aksen bisa berarti kata lain, jadi kamus menuliskannya apa adanya.
          </p>
          <div className="sound-grid">
            <div className="sound-card">
              <div className="sound-char">e</div>
              <b>Vokal depan [e]</b>
              <span>
                <i>belo</i> — panjang · <i>peneq</i> — pendek
              </span>
            </div>
            <div className="sound-card">
              <div className="sound-char">ě</div>
              <b>Vokal pepet [ə]</b>
              <span>
                <i>pělam</i> — mangga · <i>pěnat</i> — asap
              </span>
            </div>
            <div className="sound-card">
              <div className="sound-char">é</div>
              <b>Vokal terbuka [ɛ]</b>
              <span>
                <i>béang</i> — memberi · <i>pépé</i> — bisu, gagu
              </span>
            </div>
            <div className="sound-card">
              <div className="sound-char">o</div>
              <b>Vokal belakang [o]</b>
              <span>
                <i>poto</i> — ujung · <i>loto</i> — beras
              </span>
            </div>
            <div className="sound-card">
              <div className="sound-char">ó</div>
              <b>Vokal belakang terbuka [ɔ]</b>
              <span>
                <i>pólak</i> — patah · <i>dóa</i> — doa
              </span>
            </div>
            <div className="sound-card">
              <div className="sound-char">&apos;</div>
              <b>Hamzah / glotal [ʔ]</b>
              <span>
                <i>do&apos;</i> — jauh · <i>aiq</i> — air (q di akhir kata adalah bunyi
                hamzah)
              </span>
            </div>
          </div>
        </div>

        <div className="guide-sec">
          <h3>Kode dialek</h3>
          <p>
            Sebagian lema punya bentuk berbeda antarwilayah. Kolom dialek pada entri
            menuliskan bentuk variannya beserta kodenya, misalnya <i>abe</i> “kakek,
            nenek” berbentuk <i>papin</i> di DT dan <i>papun</i> di DJ, sedangkan{' '}
            <i>ade</i> “yang” berbentuk <i>anu</i> di DT, DJ, dan DTn.
          </p>
          <div className="dialect-rows">
            <div className="dialect-row">
              <code>DJ</code>
              <span>
                <b>Dialek Jereweh</b> — dituturkan di wilayah Jereweh.
              </span>
            </div>
            <div className="dialect-row">
              <code>DT</code>
              <span>
                <b>Dialek Taliwang</b> — dituturkan di wilayah Taliwang.
              </span>
            </div>
            <div className="dialect-row">
              <code>DTn</code>
              <span>
                <b>Dialek Tongo</b> — dituturkan di wilayah Tongo.
              </span>
            </div>
            <div className="dialect-row">
              <code>DS</code>
              <span>
                <b>Dialek Sumbawa</b> — bentuk yang muncul pada sebagian kecil entri
                sebagai varian Sumbawa.
              </span>
            </div>
          </div>
        </div>

        <div className="guide-sec">
          <h3>Aksara Satera Jontal</h3>
          <p>
            Setiap lema dalam kamus ini juga dipetakan ke aksara tradisional{' '}
            <strong>Satera Jontal</strong> (aksara Samawa / Sumbawa) merujuk proposal
            Unicode <em>UTC L2/16-096</em> dan buku muatan lokal{' '}
            <em>Belajar Baca Tulis Satera Jontal</em>. Sistem ini berjenis{' '}
            <em>abugida</em>: 19 huruf dasar (<em>Ina Satera</em> + <code>qa</code>)
            memiliki vokal bawaan <code>/a/</code>, diubah dengan 4 tanda vokal (
            <code>i</code> titik atas, <code>u</code> titik bawah, <code>e</code> garis
            kiri, <code>o</code> garis kanan), serta tanda pemati (<em>kekan</em>{' '}
            <code>ˇ</code>) di atas huruf untuk konsonan penutup suku kata.
          </p>

          <div className="jontal-grid" aria-label="Tabel huruf dasar Ina Satera">
            {SATERA_CORE_CHART.map((item) => (
              <div key={item.label} className="jontal-cell">
                <SateraJontal code={item.code} size="md" label={`Huruf ${item.label}`} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          <div className="jontal-vowels" aria-label="Tanda vokal dan pemati kekan">
            {SATERA_VOWEL_CHART.map((item) => (
              <div key={item.label} className="jontal-vowel-item">
                <SateraJontal code={item.code} size="md" label={item.label} />
                <div>
                  <b>{item.label}</b>
                  <small>{item.note}</small>
                </div>
              </div>
            ))}
          </div>

          <div className="jontal-sample">
            <span className="jontal-sample-label">Contoh penulisan:</span>
            <SateraJontal text="satera jontal" size="md" label="Satera Jontal" />
            <span className="jontal-sample-latin">satera jontal</span>
          </div>
        </div>
      </div>
    </section>
  );
}
