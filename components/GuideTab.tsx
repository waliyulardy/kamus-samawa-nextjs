import { type PosCount, posFull } from '../lib/dictionary-core';

type GuideTabProps = {
  active: boolean;
  posCounts: PosCount[];
};

export function GuideTab({ active, posCounts }: GuideTabProps) {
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
          <h3>Kelas kata</h3>
          <p>Singkatan kelas kata yang dipakai di seluruh entri kamus:</p>
          <div className="legend">
            {posCounts.map(({ pos, count }) => (
              <div key={pos}>
                <code>{pos}</code>
                <span>
                  {posFull(pos)} — {count.toLocaleString('id-ID')} kata
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
