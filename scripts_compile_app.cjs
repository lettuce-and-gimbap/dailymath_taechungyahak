/* scripts_rebuild_index.py 가 부르는 변환기 (직접 실행하지 않는다).
   표준 입력으로 받은 js/ 이어붙인 글(JSX·최신 문법)을 브라우저가 바로 실행할 수 있는 JS 로 바꿔 표준 출력으로 내보낸다.
   사용법 : node scripts_compile_app.cjs <babel.min.js 경로>

   옵션은 @babel/standalone 이 <script type="text/babel"> 을 만났을 때 쓰는 기본값과 똑같이 둔다.
   그래야 예전에 휴대폰에서 변환하던 결과와 같은 코드가 나온다.
   파일별로 나누지 않고 한 번에 변환한다 — 나누면 Babel 이 만드는 임시 전역 변수(_excluded 등)가 파일끼리 덮어쓴다. */
const path = require('path');
const vm = require('vm');
const Babel = require(path.resolve(process.argv[2]));

const chunks = [];
process.stdin.on('data', c => chunks.push(c));
process.stdin.on('end', () => {
  try {
    let { code } = Babel.transform(Buffer.concat(chunks).toString('utf8'), {
      filename: 'app.js',
      presets: ['react', 'env'],
      plugins: ['transform-class-properties', 'transform-object-rest-spread', 'transform-flow-strip-types'],
      compact: false,                                       // 줄을 살려 둬야 git diff 와 오류 줄 번호를 읽을 수 있다
      shouldPrintComment: c => c.includes('=========='),    // 파일 경계 표시만 남긴다
    });
    // HTML 안에 그대로 넣으므로 스크립트를 일찍 닫거나 주석으로 읽힐 글자를 막는다 (문자열 값은 같다)
    code = code.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
    new vm.Script(code, { filename: 'app.js' });            // 문법이 깨졌으면 여기서 멈춘다
    process.stdout.write(code + '\n');
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
});
