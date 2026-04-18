#!/bin/bash
# 🎤 English Pronunciation Helper
# Dùng: ./speak.sh "developer"
# Dùng: ./speak.sh "Hi, my name is Viet" slow
# Dùng: ./speak.sh "project" repeat
# Dùng: ./speak.sh "project" uk

VOICE_US="Samantha"    # Giọng Mỹ (nữ, tự nhiên)
VOICE_UK="Daniel"      # Giọng Anh (nam)
VOICE_AU="Karen"       # Giọng Úc (nữ)

TEXT="$1"
MODE="$2"

if [ -z "$TEXT" ]; then
    echo "🎤 English Pronunciation Helper"
    echo ""
    echo "Cách dùng:"
    echo "  ./speak.sh \"developer\"              → Nghe 1 lần (giọng Mỹ)"
    echo "  ./speak.sh \"developer\" slow          → Nghe chậm"
    echo "  ./speak.sh \"developer\" repeat        → Nghe 3 lần (để bắt chước)"
    echo "  ./speak.sh \"developer\" uk            → Giọng Anh (UK)"
    echo "  ./speak.sh \"developer\" au            → Giọng Úc"
    echo "  ./speak.sh \"developer\" all           → Nghe cả 3 accent"
    echo "  ./speak.sh \"developer\" drill         → Nghe chậm → thường → nhanh"
    echo ""
    echo "Ví dụ:"
    echo "  ./speak.sh \"Hi, my name is Viet. I'm a backend developer.\""
    echo "  ./speak.sh \"project\" repeat"
    exit 0
fi

case "$MODE" in
    slow)
        echo "🐢 Nghe chậm: \"$TEXT\""
        say -v $VOICE_US -r 100 "$TEXT"
        ;;
    repeat)
        echo "🔁 Nghe 3 lần: \"$TEXT\""
        echo "   Lần 1 (chậm)..."
        say -v $VOICE_US -r 110 "$TEXT"
        sleep 1.5
        echo "   Lần 2 (bình thường)..."
        say -v $VOICE_US -r 160 "$TEXT"
        sleep 1.5
        echo "   Lần 3 (bình thường) → Nói theo nào!"
        say -v $VOICE_US -r 160 "$TEXT"
        ;;
    uk)
        echo "🇬🇧 Giọng Anh (UK): \"$TEXT\""
        say -v $VOICE_UK -r 150 "$TEXT"
        ;;
    au)
        echo "🇦🇺 Giọng Úc: \"$TEXT\""
        say -v $VOICE_AU -r 150 "$TEXT"
        ;;
    all)
        echo "🌍 So sánh 3 accent: \"$TEXT\""
        echo "   🇺🇸 Mỹ..."
        say -v $VOICE_US -r 150 "$TEXT"
        sleep 1.5
        echo "   🇬🇧 Anh..."
        say -v $VOICE_UK -r 150 "$TEXT"
        sleep 1.5
        echo "   🇦🇺 Úc..."
        say -v $VOICE_AU -r 150 "$TEXT"
        ;;
    drill)
        echo "📢 Pronunciation Drill: \"$TEXT\""
        echo "   🐢 Chậm..."
        say -v $VOICE_US -r 90 "$TEXT"
        sleep 2
        echo "   🚶 Bình thường..."
        say -v $VOICE_US -r 150 "$TEXT"
        sleep 2
        echo "   🏃 Nhanh (tự nhiên)..."
        say -v $VOICE_US -r 190 "$TEXT"
        ;;
    *)
        echo "🔊 \"$TEXT\""
        say -v $VOICE_US -r 150 "$TEXT"
        ;;
esac
